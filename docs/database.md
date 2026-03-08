# Database Design (PostgreSQL 16+)

## Objetivo
Definir la capa de persistencia para el proyecto Personal Finance Tracker, alineada con la constitucion del repositorio y enfocada en integridad de datos, precision monetaria y escalabilidad operativa.

Nota de trazabilidad: en este workspace no se encontro `project.md`; el diseno se basa en la constitucion activa (`.specify/memory/constitution.md`).

## Seccion sugerida para `config.yaml`
```yaml
agents:
  - id: db-specialist
    name: DB Specialist (PostgreSQL)
    role: Arquitecto de Datos Senior
    ownership:
      - Diseno de esquema relacional y normalizacion
      - Integridad referencial y reglas criticas en base de datos
      - Estrategia de indices (B-Tree, GIN, parciales)
      - Estrategia de migraciones versionadas (sin cambios manuales)
      - Recomendaciones de performance (vacuum, particionamiento, soft delete)
    deliverables:
      - docs/database.md actualizado
      - Diagrama de tablas en Mermaid
      - Diccionario de datos y constraints
      - Plan inicial de migraciones
    non_goals:
      - Cambios directos en produccion fuera de migraciones
      - SQL ad-hoc sin versionado ni revision
```

## Principios de modelado
- IDs con `UUID` (`gen_random_uuid()`) para evitar colisiones y simplificar integracion distribuida.
- Datos monetarios en `NUMERIC(12,2)` (sin `float`), con `CHECK (amount > 0)`.
- Datos semiestructurados en `JSONB` con indice GIN cuando exista filtro por claves internas.
- Campos temporales en `TIMESTAMPTZ` para auditoria consistente.
- `NOT NULL` por defecto salvo campos explicitamente opcionales.
- Soft delete con `deleted_at TIMESTAMPTZ NULL` en entidades de negocio.

## Extensiones y tipos
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto; -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS citext;   -- email case-insensitive

CREATE TYPE transaction_type AS ENUM ('expense', 'income');
CREATE TYPE category_type AS ENUM ('expense', 'income');
```

## Diagrama de tablas (Mermaid)
```mermaid
erDiagram
  users ||--o{ user_telegram : links
  users ||--o{ transactions : owns
  categories ||--o{ transactions : classifies

  users {
    uuid id PK
    text name
    citext email UK
    text password_hash
    timestamptz created_at
    timestamptz updated_at
    timestamptz deleted_at
  }

  user_telegram {
    uuid id PK
    uuid user_id FK
    bigint telegram_id UK
    text username
    text first_name
    text last_name
    timestamptz linked_at
    timestamptz unlinked_at
  }

  categories {
    uuid id PK
    text name
    category_type type
    boolean is_system
    timestamptz created_at
    timestamptz updated_at
    timestamptz deleted_at
  }

  transactions {
    uuid id PK
    uuid user_id FK
    uuid category_id FK
    transaction_type type
    numeric amount
    date transaction_date
    text description
    jsonb metadata
    timestamptz created_at
    timestamptz updated_at
    timestamptz deleted_at
  }
```

## Diccionario de datos inicial

### `users`
- `id UUID PK DEFAULT gen_random_uuid()`.
- `name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2)`.
- `email CITEXT NULL UNIQUE`.
- `password_hash TEXT NULL`.
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- `deleted_at TIMESTAMPTZ NULL`.
- Reglas:
  - `CHECK (email IS NULL OR position('@' in email) > 1)`.
  - `CHECK (password_hash IS NULL OR char_length(password_hash) >= 20)`.

### `user_telegram`
- `id UUID PK DEFAULT gen_random_uuid()`.
- `user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT`.
- `telegram_id BIGINT NOT NULL UNIQUE`.
- `username TEXT NULL`.
- `first_name TEXT NULL`.
- `last_name TEXT NULL`.
- `linked_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- `unlinked_at TIMESTAMPTZ NULL`.
- Reglas:
  - `CHECK (telegram_id > 0)`.
  - Un usuario puede tener multiples vinculaciones historicas; para una sola activa usar indice parcial unico.

### `categories`
- `id UUID PK DEFAULT gen_random_uuid()`.
- `name TEXT NOT NULL`.
- `type category_type NOT NULL`.
- `is_system BOOLEAN NOT NULL DEFAULT false`.
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- `deleted_at TIMESTAMPTZ NULL`.
- Reglas:
  - `CHECK (char_length(trim(name)) >= 2)`.
  - `UNIQUE (name, type)` para evitar duplicados semanticos.

### `transactions`
- `id UUID PK DEFAULT gen_random_uuid()`.
- `user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT`.
- `category_id UUID NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE SET NULL`.
- `type transaction_type NOT NULL`.
- `amount NUMERIC(12,2) NOT NULL CHECK (amount > 0)`.
- `transaction_date DATE NOT NULL`.
- `description TEXT NULL`.
- `metadata JSONB NOT NULL DEFAULT '{}'::jsonb`.
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- `deleted_at TIMESTAMPTZ NULL`.
- Reglas:
  - `CHECK (transaction_date <= (CURRENT_DATE + INTERVAL '1 day'))` para prevenir fechas futuras extremas.
  - Validacion de coherencia `transactions.type` vs `categories.type` mediante trigger `BEFORE INSERT/UPDATE`.

## DDL base sugerido
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  email CITEXT UNIQUE,
  password_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  CHECK (email IS NULL OR position('@' in email) > 1),
  CHECK (password_hash IS NULL OR char_length(password_hash) >= 20)
);

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  type category_type NOT NULL,
  is_system BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (name, type)
);

CREATE TABLE user_telegram (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  telegram_id BIGINT NOT NULL UNIQUE CHECK (telegram_id > 0),
  username TEXT,
  first_name TEXT,
  last_name TEXT,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  unlinked_at TIMESTAMPTZ
);

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  category_id UUID REFERENCES categories(id) ON UPDATE CASCADE ON DELETE SET NULL,
  type transaction_type NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  transaction_date DATE NOT NULL,
  description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  CHECK (transaction_date <= (CURRENT_DATE + INTERVAL '1 day'))
);
```

## Estrategia de indices

### B-Tree (FKs y filtros frecuentes)
```sql
CREATE INDEX idx_user_telegram_user_id ON user_telegram (user_id);
CREATE INDEX idx_transactions_user_id ON transactions (user_id);
CREATE INDEX idx_transactions_category_id ON transactions (category_id);
CREATE INDEX idx_transactions_user_date ON transactions (user_id, transaction_date DESC);
CREATE INDEX idx_transactions_active_user_date
  ON transactions (user_id, transaction_date DESC)
  WHERE deleted_at IS NULL;
```

### GIN (texto y JSONB)
```sql
ALTER TABLE transactions
  ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector('simple', coalesce(description, ''))
  ) STORED;

CREATE INDEX idx_transactions_search_vector_gin
  ON transactions USING GIN (search_vector);

CREATE INDEX idx_transactions_metadata_gin
  ON transactions USING GIN (metadata jsonb_path_ops);
```

### Unicidad parcial para vinculacion activa
```sql
CREATE UNIQUE INDEX uq_user_telegram_active
  ON user_telegram (user_id)
  WHERE unlinked_at IS NULL;
```

## Integridad referencial y reglas de negocio
- Todas las FKs usan `ON UPDATE CASCADE`.
- `ON DELETE RESTRICT` donde borrar padre afectaria trazabilidad financiera (`users`), y `SET NULL` cuando la categoria puede retirarse sin perder transaccion historica.
- `NOT NULL` en campos estructurales (IDs, tipos, fechas operativas, monto).
- `CHECK` en monto, longitud minima de nombre, telegram_id positivo, y fecha operativa valida.
- Trigger recomendado para mantener `updated_at` y para coherencia `transaction.type == category.type`.

## Migraciones (obligatorio)
- El esquema se gestiona solo por migraciones versionadas (ejemplo recomendado: Prisma Migrate con SQL revisado en PR).
- Queda prohibido aplicar cambios manuales en produccion.
- Flujo minimo:
  1. Generar migracion local.
  2. Revisar SQL generado (constraints, indices, tipos).
  3. Ejecutar en CI sobre base limpia y base con datos de prueba.
  4. Aplicar en staging, luego produccion.
- Cada migracion debe incluir rollback logico (o migracion compensatoria documentada).

## Performance y operacion

### Vacuum / Analyze
- Mantener `autovacuum` habilitado globalmente.
- Para `transactions`, ajustar:
  - `autovacuum_vacuum_scale_factor` bajo (ej. `0.02`).
  - `autovacuum_analyze_scale_factor` bajo (ej. `0.01`).
- Monitorear bloat e hit ratio con `pg_stat_user_tables` y `pg_stat_statements`.

### Particionamiento
- Activar particionamiento por rango mensual en `transactions(transaction_date)` si:
  - supera ~10M filas, o
  - el volumen mensual genera planes lentos pese a indices.
- Mantener estrategia de pruning y creacion automatica de particiones futuras.

### Soft delete
- Usar `deleted_at` en entidades de negocio.
- Consultas funcionales deben filtrar `deleted_at IS NULL`.
- Preferir indices parciales para consultas activas.
- Definir politica de retencion para hard delete fisico historico (batch fuera de horario pico).

## Proximo paso tecnico
- Traducir este diseno a `prisma/schema.prisma` y crear migracion inicial `0001_init` con pruebas de integridad (FK, CHECK, indices y trigger).

## Estado de implementacion (2026-03-08)
- Se creo `src/prisma/schema.prisma` con modelos: `User`, `UserTelegramLink`, `Category`, `Transaction`, `AuditEvent`.
- Se agregaron migraciones versionadas:
  - `src/prisma/migrations/0000_baseline/migration.sql`
  - `src/prisma/migrations/0001_core_transactions/migration.sql`
  - `src/prisma/migrations/0002_categories/migration.sql`
  - `src/prisma/migrations/0003_user_telegram/migration.sql`
  - `src/prisma/migrations/0004_indexes_audit_perf/migration.sql`
- Se implementaron servicios/repositorios base y rutas API para `transactions`, `categories` y `telegram/link`.
- Se incluyeron pruebas base de contrato, integracion y unitarias como esqueleto ejecutable.

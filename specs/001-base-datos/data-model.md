# Data Model - Base de Datos Inicial

## Entidad: User
- Purpose: Cuenta principal del sistema.
- Fields:
  - `id: UUID` (PK)
  - `name: TEXT` (required)
  - `email: CITEXT` (nullable, unique)
  - `password_hash: TEXT` (nullable)
  - `created_at: TIMESTAMPTZ` (required)
  - `updated_at: TIMESTAMPTZ` (required)
  - `deleted_at: TIMESTAMPTZ` (nullable)
- Validation rules:
  - `name` minimo 2 caracteres.
  - `email` valido cuando exista.
- Relationships:
  - 1:N con `Transaction`.
  - 1:N con `UserTelegramLink`.
  - 1:N con `Category` personalizada.

## Entidad: UserTelegramLink
- Purpose: Vinculacion de cuenta interna con identidad Telegram.
- Fields:
  - `id: UUID` (PK)
  - `user_id: UUID` (FK -> User.id)
  - `telegram_id: BIGINT` (required, unique para vinculacion activa)
  - `username: TEXT` (nullable)
  - `first_name: TEXT` (nullable)
  - `last_name: TEXT` (nullable)
  - `linked_at: TIMESTAMPTZ` (required)
  - `unlinked_at: TIMESTAMPTZ` (nullable)
- Validation rules:
  - `telegram_id > 0`.
- Relationships:
  - N:1 con `User`.
- State transitions:
  - `active` -> `unlinked` cuando `unlinked_at` se define.

## Entidad: Category
- Purpose: Clasificacion de transacciones por tipo contable.
- Fields:
  - `id: UUID` (PK)
  - `owner_user_id: UUID` (nullable, FK -> User.id para categorias personalizadas)
  - `name: TEXT` (required)
  - `type: ENUM(expense|income)` (required)
  - `scope: ENUM(global|personal)` (required)
  - `is_system: BOOLEAN` (required, default false)
  - `created_at: TIMESTAMPTZ` (required)
  - `updated_at: TIMESTAMPTZ` (required)
  - `deleted_at: TIMESTAMPTZ` (nullable)
- Validation rules:
  - `name` minimo 2 caracteres.
  - Si `scope = personal`, `owner_user_id` es obligatorio.
  - Si `scope = global`, `owner_user_id` debe ser NULL.
  - Unicidad por (`scope`, `owner_user_id`, `type`, `name`) con normalizacion case-insensitive.
- Relationships:
  - 1:N con `Transaction` (opcional en transaccion).

## Entidad: Transaction
- Purpose: Movimiento financiero de ingreso o gasto.
- Fields:
  - `id: UUID` (PK)
  - `user_id: UUID` (FK -> User.id)
  - `category_id: UUID` (nullable, FK -> Category.id)
  - `type: ENUM(expense|income)` (required)
  - `amount: NUMERIC(12,2)` (required)
  - `currency_code: CHAR(3)` (required, moneda unica del sistema en esta version)
  - `transaction_date: DATE` (required)
  - `description: TEXT` (nullable)
  - `metadata: JSONB` (required, default `{}`)
  - `created_at: TIMESTAMPTZ` (required)
  - `updated_at: TIMESTAMPTZ` (required)
  - `deleted_at: TIMESTAMPTZ` (nullable)
- Validation rules:
  - `amount > 0`.
  - `currency_code` debe igualar moneda configurada a nivel sistema.
  - categoria eliminada logicamente no puede asignarse a nuevas transacciones.
  - tipo de transaccion debe ser consistente con tipo de categoria cuando exista categoria.
- Relationships:
  - N:1 con `User`.
  - N:1 opcional con `Category`.
- State transitions:
  - `active` -> `deleted` via `deleted_at`.

## Entidad: AuditEvent
- Purpose: Bitacora inmutable de cambios criticos.
- Fields:
  - `id: UUID` (PK)
  - `entity_name: TEXT` (required: transactions|categories|user_telegram)
  - `entity_id: UUID` (required)
  - `operation: ENUM(insert|update|soft_delete|unlink)` (required)
  - `actor_type: ENUM(api|bot|system)` (required)
  - `actor_id: UUID` (nullable)
  - `event_at: TIMESTAMPTZ` (required)
  - `before_data: JSONB` (nullable)
  - `after_data: JSONB` (nullable)
- Validation rules:
  - registro inmutable (solo INSERT).
  - `before_data`/`after_data` obligatorios segun tipo de operacion.
- Relationships:
  - Referencia logica a entidad auditada por (`entity_name`, `entity_id`).

## Relaciones resumen
- `users` 1:N `transactions`
- `users` 1:N `user_telegram`
- `users` 1:N `categories` (solo scope personal)
- `categories` 1:N `transactions`
- `audit_events` registra cambios de `transactions`, `categories`, `user_telegram`

# Quickstart - Validacion de Diseno de Persistencia

## 1. Prerrequisitos
- Node.js LTS instalado.
- PostgreSQL 16+ disponible.
- Variables de entorno minimas configuradas:
  - `DATABASE_URL`
  - `JWT_SECRET`
  - `SYSTEM_CURRENCY` (moneda unica, p.ej. `USD`)

## 2. Preparar esquema
1. Definir modelos en `src/prisma/schema.prisma` segun `data-model.md`.
2. Generar migracion inicial:
   - `npx prisma migrate dev --name init_persistence`
3. Verificar que no existan cambios manuales fuera de migraciones.

## 3. Seed minimo recomendado
- Crear categorias globales de ejemplo:
  - `Comida` (`expense`)
  - `Transporte` (`expense`)
  - `Salario` (`income`)

## 4. Smoke test de reglas criticas
1. Crear usuario.
2. Vincular `telegram_id` valido.
3. Crear categoria personalizada para el usuario.
4. Registrar transaccion valida (`amount > 0`).
5. Intentar registrar transaccion con `amount <= 0` (debe fallar).
6. Soft-delete de categoria usada en historico y confirmar:
   - transacciones historicas conservan referencia.
   - la categoria no aparece como seleccionable para nuevas transacciones.

## 5. Smoke test de auditoria
- Confirmar que inserciones/actualizaciones/soft delete en entidades auditadas
  generan filas en `audit_events` con:
  - `entity_name`
  - `entity_id`
  - `operation`
  - `event_at`
  - `actor_type` y `actor_id` cuando aplique

## 6. Checklist de constitucion
- Monto monetario en `NUMERIC(12,2)`.
- Lookup Telegram solo por `telegram_id`.
- Acceso a datos via Prisma (excepto SQL de migraciones).
- Pruebas unitarias para servicios y de integracion para bot/API.

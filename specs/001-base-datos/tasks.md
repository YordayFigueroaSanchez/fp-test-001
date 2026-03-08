---
description: "Task list for Base de Datos Inicial para Finanzas Personales"
---

# Tasks: Base de Datos Inicial para Finanzas Personales

**Input**: Design documents from `specs/001-base-datos/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Las pruebas son obligatorias por constitucion para cambios en `services/`, `bot/handlers` y `api/routes`.

**Organization**: Tasks grouped by user story to keep each increment independently implementable and testable.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dejar listo el esqueleto tecnico para implementar el dominio.

- [X] T001 Crear estructura base de servicio en `src/api/.gitkeep`, `src/bot/.gitkeep`, `src/services/.gitkeep`, `src/prisma/.gitkeep`, `tests/contract/.gitkeep`, `tests/integration/.gitkeep` y `tests/unit/.gitkeep`
- [X] T002 Inicializar esquema Prisma base en `src/prisma/schema.prisma`
- [X] T003 [P] Definir variables de entorno y validacion Zod en `src/services/config/env.schema.ts`
- [X] T004 [P] Configurar pruebas y scripts de calidad en `package.json`
- [X] T005 [P] Crear migracion inicial vacia y estructura de migraciones en `src/prisma/migrations/0000_baseline/migration.sql`
- [X] T006 Crear tipos de dominio compartidos (enums de tipo/scope/operacion) en `src/services/domain/types.ts`
- [X] T007 Implementar fabrica de cliente Prisma en `src/services/db/prisma.ts`
- [X] T008 [P] Implementar helper de soft delete y filtros activos en `src/services/db/soft-delete.ts`
- [X] T009 [P] Implementar servicio comun de auditoria en `src/services/audit/audit.service.ts`
- [X] T010 Implementar validadores base (`uuid`, dinero, fecha) en `src/services/validation/common.schema.ts`
- [X] T011 Definir contrato de actor de auditoria (api/bot/system) en `src/services/auth/actor-context.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Infraestructura bloqueante para todas las historias.

- [X] T012 Crear harness de base de datos para pruebas de integracion en `tests/integration/setup/test-db.ts`
- [X] T013 Crear harness de validacion de contratos OpenAPI en `tests/contract/setup/openapi-client.ts`

**Checkpoint**: Al completar esta fase, las historias de usuario pueden ejecutarse.

---

## Phase 3: User Story 1 - Registrar transacciones financieras (Priority: P1) MVP

**Goal**: Persistir transacciones de ingreso/gasto con reglas monetarias y auditoria.

**Independent Test**: Registrar ingreso y gasto validos, consultar historial y verificar rechazo de monto invalido.

### Tests for User Story 1

- [X] T014 [P] [US1] Crear pruebas de contrato para `POST/GET /v1/transactions` en `tests/contract/transactions.contract.test.ts`
- [X] T015 [P] [US1] Crear pruebas de integracion del flujo de transacciones en `tests/integration/transactions.integration.test.ts`

### Implementation for User Story 1

- [X] T016 [US1] Modelar `User`, `Transaction` y `AuditEvent` en `src/prisma/schema.prisma`
- [X] T017 [US1] Crear migracion de core transaccional en `src/prisma/migrations/0001_core_transactions/migration.sql`
- [X] T018 [US1] Implementar repositorio de transacciones en `src/services/transactions/transaction.repository.ts`
- [X] T019 [US1] Implementar servicio de transacciones con reglas de moneda y monto en `src/services/transactions/transaction.service.ts`
- [X] T020 [US1] Implementar rutas API de transacciones en `src/api/routes/transactions.routes.ts`
- [X] T021 [US1] Implementar schemas Zod de transacciones en `src/api/routes/schemas/transactions.schema.ts`
- [X] T022 [US1] Implementar handlers de bot `/addexpense` y `/addincome` en `src/bot/handlers/transactions.handler.ts`
- [X] T023 [US1] Integrar emision de eventos de auditoria para escrituras de transacciones en `src/services/audit/audit-transaction.listener.ts`

**Checkpoint**: US1 operativa de forma independiente.

---

## Phase 4: User Story 2 - Gestionar categorias contables (Priority: P2)

**Goal**: Soportar catalogo mixto (global/personal), visibilidad por propietario y soft delete seguro.

**Independent Test**: Crear categorias globales y personales, validar visibilidad y bloquear reutilizacion tras soft delete.

### Tests for User Story 2

- [X] T024 [P] [US2] Crear pruebas de contrato para `POST/GET /v1/categories` en `tests/contract/categories.contract.test.ts`
- [X] T025 [P] [US2] Crear pruebas de integracion de catalogo mixto y soft delete en `tests/integration/categories.integration.test.ts`

### Implementation for User Story 2

- [X] T026 [US2] Modelar `Category` con `scope` y `owner_user_id` en `src/prisma/schema.prisma`
- [X] T027 [US2] Crear migracion de categorias y restricciones de visibilidad en `src/prisma/migrations/0002_categories/migration.sql`
- [X] T028 [US2] Implementar repositorio de categorias con filtros por visibilidad en `src/services/categories/category.repository.ts`
- [X] T029 [US2] Implementar servicio de categorias (global/personal, unicidad, soft delete) en `src/services/categories/category.service.ts`
- [X] T030 [US2] Implementar rutas API de categorias en `src/api/routes/categories.routes.ts`
- [X] T031 [US2] Implementar schemas Zod de categorias en `src/api/routes/schemas/categories.schema.ts`
- [X] T032 [US2] Implementar handler de bot `/categories` en `src/bot/handlers/categories.handler.ts`

**Checkpoint**: US2 operativa de forma independiente.

---

## Phase 5: User Story 3 - Vincular identidad de Telegram (Priority: P3)

**Goal**: Vincular identidad Telegram por `telegram_id` con unicidad de vinculacion activa y trazabilidad.

**Independent Test**: Vincular `telegram_id` valido y comprobar rechazo de duplicados activos.

### Tests for User Story 3

- [X] T033 [P] [US3] Crear pruebas de contrato para `POST /v1/telegram/link` en `tests/contract/telegram-link.contract.test.ts`
- [X] T034 [P] [US3] Crear pruebas de integracion de vinculacion Telegram en `tests/integration/telegram-link.integration.test.ts`

### Implementation for User Story 3

- [X] T035 [US3] Modelar `UserTelegramLink` con unicidad activa en `src/prisma/schema.prisma`
- [X] T036 [US3] Crear migracion de vinculacion Telegram en `src/prisma/migrations/0003_user_telegram/migration.sql`
- [X] T037 [US3] Implementar repositorio de vinculacion Telegram en `src/services/telegram/telegram-link.repository.ts`
- [X] T038 [US3] Implementar servicio de vinculacion por `telegram_id` en `src/services/telegram/telegram-link.service.ts`
- [X] T039 [US3] Implementar ruta API `/v1/telegram/link` en `src/api/routes/telegram.routes.ts`
- [X] T040 [US3] Implementar schema Zod de vinculacion Telegram en `src/api/routes/schemas/telegram.schema.ts`
- [X] T041 [US3] Implementar handler de bot `/link` en `src/bot/handlers/link.handler.ts`

**Checkpoint**: US3 operativa de forma independiente.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Endurecer rendimiento, calidad y validacion transversal.

- [X] T042 [P] Crear migracion de indices B-Tree/GIN y optimizaciones de auditoria en `src/prisma/migrations/0004_indexes_audit_perf/migration.sql`
- [X] T043 [P] Crear pruebas unitarias de servicio de transacciones en `tests/unit/services/transaction.service.test.ts`
- [X] T044 [P] Crear pruebas unitarias de servicio de categorias en `tests/unit/services/category.service.test.ts`
- [X] T045 [P] Crear pruebas unitarias de servicio de vinculacion Telegram en `tests/unit/services/telegram-link.service.test.ts`
- [X] T046 Ejecutar escenario quickstart como smoke test automatizado en `tests/integration/quickstart.smoke.test.ts`
- [X] T047 Actualizar documentacion de persistencia final en `docs/database.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (`T001`-`T011`) no depende de tareas previas.
- Foundational (`T012`-`T013`) depende de Setup y bloquea historias.
- User stories dependen de Foundational.
- Polish depende de completar historias objetivo.

### User Story Completion Order

- US1 (P1) primero para entregar MVP funcional de persistencia transaccional.
- US2 (P2) despues de US1 para habilitar clasificacion avanzada.
- US3 (P3) puede iniciar tras Foundational, pero se recomienda despues de US1 para minimizar contexto paralelo.

### Story Dependency Graph

- `US1 -> US2`
- `US1 -> US3`

---

## Parallel Execution Examples

### US1

```bash
# Contratos e integracion en paralelo
Task: T014 tests/contract/transactions.contract.test.ts
Task: T015 tests/integration/transactions.integration.test.ts
```

### US2

```bash
# Contratos e integracion en paralelo
Task: T024 tests/contract/categories.contract.test.ts
Task: T025 tests/integration/categories.integration.test.ts
```

### US3

```bash
# Contratos e integracion en paralelo
Task: T033 tests/contract/telegram-link.contract.test.ts
Task: T034 tests/integration/telegram-link.integration.test.ts
```

---

## Implementation Strategy

### MVP First (US1)

1. Completar Setup + Foundational.
2. Implementar y validar US1 extremo a extremo.
3. Liberar MVP de persistencia con auditoria transaccional.

### Incremental Delivery

1. Agregar US2 con visibilidad/soft delete de categorias.
2. Agregar US3 con vinculacion Telegram.
3. Cerrar con fase de polish y validaciones de quickstart.

### Validation Gates

1. Cada historia debe pasar sus pruebas de contrato e integracion.
2. Servicios deben contar con pruebas unitarias en fase final.
3. Ninguna tarea se marca completa sin respetar migraciones versionadas.


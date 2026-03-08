# Implementation Plan: Base de Datos Inicial para Finanzas Personales

**Branch**: `001-base-datos` | **Date**: 2026-03-08 | **Spec**: `specs/001-base-datos/spec.md`
**Input**: Feature specification from `specs/001-base-datos/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Definir la capa de persistencia inicial en PostgreSQL para usuarios, vinculacion
Telegram, categorias mixtas (global + personalizadas), transacciones y auditoria
de cambios criticos. El enfoque tecnico usara Prisma como unica via de acceso a
datos, restricciones de integridad en base de datos y esquema evolucionable via
migraciones versionadas.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript (strict) sobre Node.js LTS  
**Primary Dependencies**: Express, Prisma ORM, Zod, Grammy, JWT, bcrypt  
**Storage**: PostgreSQL 16+  
**Testing**: Vitest/Jest para unitarias + Supertest/integracion bot/API (definitivo en implementacion)  
**Target Platform**: Servicio backend Linux (API + bot runtime)
**Project Type**: Web-service con integracion bot de Telegram  
**Performance Goals**: p95 < 1s en consultas de historial reciente por usuario  
**Constraints**: Dinero en `NUMERIC(12,2)`, soft delete obligatorio, migraciones versionadas sin cambios manuales  
**Scale/Scope**: MVP de persistencia para entidades core (`users`, `user_telegram`, `categories`, `transactions`, `audit_events`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] La arquitectura separa `bot/` y `api/`, y la logica de negocio vive solo en `services/`.
- [x] No existe identificacion hardcodeada de usuarios Telegram; todo usa lookup por `telegram_id`.
- [x] Todo manejo de dinero usa `NUMERIC(12,2)` end-to-end (sin float/int para montos).
- [x] Entradas externas (API/bot/env) validadas con Zod antes de uso.
- [x] Acceso a datos via Prisma unicamente (SQL crudo solo en migraciones).
- [x] Plan de pruebas incluye unitarias para `services/` e integracion para bot/API.

## Project Structure

### Documentation (this feature)

```text
specs/001-base-datos/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
src/
├── api/
├── bot/
├── services/
└── prisma/

tests/
├── contract/
├── integration/
└── unit/
```

**Structure Decision**: Se adopta estructura de servicio unico backend con capas
`api/`, `bot/` y `services/`, cumpliendo constitucion y habilitando Prisma en
`src/prisma/`.

## Phase 0: Research Output

Investigacion consolidada en `specs/001-base-datos/research.md` para resolver
decisiones de modelado, indices, soft delete, auditoria y estrategia de
migraciones.

## Phase 1: Design & Contracts Output

- Modelo de datos en `specs/001-base-datos/data-model.md`.
- Contratos en `specs/001-base-datos/contracts/`.
- Guia de validacion/manual en `specs/001-base-datos/quickstart.md`.

## Constitution Check (Post-Design)

- [x] Arquitectura por capas preservada en el diseno documental y contratos.
- [x] Identidad Telegram modelada exclusivamente por `telegram_id` en vinculacion.
- [x] Montos definidos con precision monetaria y validacion de positividad.
- [x] Validacion de entradas externas prevista en capa de borde (API/bot/env).
- [x] Acceso a datos restringido a Prisma; SQL directo acotado a migraciones.
- [x] Estrategia de pruebas por capa documentada (unitarias + integracion).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

Sin violaciones constitucionales en este plan.

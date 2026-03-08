<!--
Sync Impact Report
- Version change: template-placeholder -> 1.0.0
- Modified principles:
  - placeholder principle 1 -> I. Arquitectura en Capas (bot/api/services)
  - placeholder principle 2 -> II. Integridad Monetaria y Modelo de Datos
  - placeholder principle 3 -> III. Tipado Estricto y Validacion de Entradas
  - placeholder principle 4 -> IV. Acceso a Datos Solo con Prisma
  - placeholder principle 5 -> V. Pruebas Obligatorias por Capa
- Added sections:
	- Stack Tecnologico y Esquema de Datos
	- Flujo de Desarrollo y Quality Gates
- Removed sections:
	- Ninguna
- Templates requiring updates:
  - UPDATED: .specify/templates/plan-template.md
  - UPDATED: .specify/templates/spec-template.md
  - UPDATED: .specify/templates/tasks-template.md
  - PENDING (no existe en este repositorio): .specify/templates/commands/*.md
- Follow-up TODOs:
  - Ninguno
-->

# Personal Finance Tracker Constitution

## Core Principles

### I. Arquitectura en Capas (bot/api/services)
El codigo DEBE separar `src/bot/` y `src/api/`, compartiendo logica unicamente desde
`src/services/`. Los handlers de Grammy y los route handlers de Express NO pueden
contener logica de negocio; solo orquestan entrada/salida, autenticacion y llamado a
servicios. Esto asegura reutilizacion consistente y evita divergencia de reglas entre
canales.

### II. Integridad Monetaria y Modelo de Datos
Todo monto monetario DEBE almacenarse y procesarse como `NUMERIC(12,2)`.
Esta prohibido usar `float` o enteros para representar dinero en persistencia o reglas
de negocio. La identificacion de usuarios desde Telegram DEBE resolverse siempre por
`telegram_id` mediante tabla de vinculacion, nunca por `user_id` hardcodeado.
Esto protege precision financiera y trazabilidad de identidad.

### III. Tipado Estricto y Validacion de Entradas
El proyecto DEBE usar TypeScript en modo estricto y toda funcion DEBE declarar tipos
explicitos (sin `implicit any`). Toda entrada externa DEBE validarse con Zod,
incluyendo mensajes/comandos del bot, bodies de API y variables de entorno al
arranque. Ninguna ruta o handler puede consumir datos no validados.

### IV. Acceso a Datos Solo con Prisma
Prisma es la unica via permitida para acceder a PostgreSQL desde codigo de aplicacion.
Se prohibe SQL crudo fuera de migraciones administradas. Las operaciones de datos
DEBEN respetar el esquema canonical para `users`, `user_telegram`, `categories` y
`transactions` para mantener consistencia de dominio y portabilidad del codigo.

### V. Pruebas Obligatorias por Capa
Cada funcion en `services/` DEBE tener pruebas unitarias. Los handlers del bot y rutas
de API DEBEN tener pruebas de integracion. Las pruebas que involucren persistencia
DEBEN validar transacciones usando cliente Prisma mockeado segun el caso de prueba.
Ningun cambio puede considerarse completo sin cobertura de pruebas acorde a su capa.

## Stack Tecnologico y Esquema de Datos

Stack obligatorio del proyecto:

- Runtime: Node.js
- Lenguaje: TypeScript (strict mode)
- Framework API: Express
- ORM: Prisma
- Base de datos: PostgreSQL
- Bot de Telegram: Grammy
- Validacion: Zod
- Autenticacion: JWT + bcrypt

Esquema minimo de datos obligatorio:

- `users`: `id`, `name`, `email` (nullable), `password` (nullable), `created_at`
- `user_telegram`: `id`, `user_id` (FK), `telegram_id` (BIGINT), `username`,
	`first_name`, `last_name`, `linked_at`
- `categories`: `id`, `name`, `type` (`expense | income`)
- `transactions`: `id`, `user_id` (FK), `category_id` (FK nullable), `type`
	(`expense | income`), `amount` (`NUMERIC(12,2)`), `date` (`DATE`),
	`description`, `created_at`

## Flujo de Desarrollo y Quality Gates

Estructura objetivo del codigo fuente:

```text
src/
├── bot/handlers/
├── bot/bot.ts
├── api/routes/
├── api/server.ts
├── services/
├── prisma/schema.prisma
└── index.ts
```

Quality gates obligatorios para cada entrega:

- Gate de arquitectura: sin logica de negocio en handlers de bot o rutas API.
- Gate de validacion: Zod en todas las entradas externas y en entorno al startup.
- Gate de datos: uso exclusivo de Prisma y cumplimiento de `NUMERIC(12,2)`.
- Gate de pruebas: unitarias en `services/` e integracion en bot/API para cambios.

## Governance

Esta constitucion prevalece sobre otras convenciones operativas del repositorio.
Toda modificacion a principios o quality gates REQUIERE: (1) propuesta en PR,
(2) actualizacion de plantillas afectadas en `.specify/templates/`,
(3) justificacion del impacto en migracion tecnica si aplica.

Politica de versionado constitucional (SemVer):

- MAJOR: eliminacion o redefinicion incompatible de principios/gates.
- MINOR: adicion de nuevos principios/secciones o expansion normativa material.
- PATCH: aclaraciones, redaccion o ajustes no semanticos.

Cumplimiento y revisiones:

- Todo plan (`/speckit.plan`) DEBE completar Constitution Check explicito.
- Toda especificacion (`/speckit.specify`) DEBE mapear requisitos a principios.
- Toda lista de tareas (`/speckit.tasks`) DEBE incluir tareas de pruebas mandatorias
	por capa cuando haya cambios en servicios, bot o API.

**Version**: 1.0.0 | **Ratified**: 2026-03-07 | **Last Amended**: 2026-03-07

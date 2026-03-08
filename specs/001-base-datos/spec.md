# Feature Specification: Base de Datos Inicial para Finanzas Personales

**Feature Branch**: `001-base-datos`  
**Created**: 2026-03-08  
**Status**: Closed  
**Input**: User description: "crear base de datos"

## Clarifications

### Session 2026-03-08

- Q: Alcance de categorias contables: globales, por usuario o mixtas? → A: Modelo mixto (globales + personalizadas por usuario).
- Q: Que pasa al eliminar una categoria con transacciones historicas? → A: Soft delete; se conserva `category_id` historico y se bloquea su uso en nuevas transacciones.
- Q: Como se comparte la visibilidad de categorias personalizadas? → A: Solo visibles/usables por su usuario propietario; las globales son visibles para todos.
- Q: Como se manejara la moneda en esta version? → A: Moneda unica por sistema.
- Q: Que nivel de auditoria de cambios sera obligatorio en BD? → A: Auditoria obligatoria para cambios criticos (`transactions`, `categories`, `user_telegram`) con tabla de eventos.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar transacciones financieras (Priority: P1)

Como usuario final, quiero guardar ingresos y gastos con su fecha, monto y categoria para tener un historial financiero confiable desde el primer uso.

**Why this priority**: Sin persistencia de transacciones no existe valor central del producto.

**Independent Test**: Puede probarse creando una transaccion de ingreso y una de gasto, y verificando que ambas queden almacenadas con sus datos completos y se puedan consultar de forma consistente.

**Acceptance Scenarios**:

1. **Given** un usuario existente, **When** registra un gasto con monto, fecha y categoria valida, **Then** la transaccion se guarda y queda asociada a su cuenta.
2. **Given** un usuario existente, **When** registra un ingreso con monto, fecha y descripcion opcional, **Then** la transaccion se guarda con los metadatos esperados.

---

### User Story 2 - Gestionar categorias contables (Priority: P2)

Como usuario final, quiero crear y mantener categorias de ingreso y gasto para clasificar mis movimientos de forma ordenada.

**Why this priority**: La categorizacion mejora analisis y usabilidad, pero depende de tener transacciones persistidas.

**Independent Test**: Puede probarse creando categorias de ambos tipos y verificando que no se permitan duplicados semanticos para el mismo tipo.

**Acceptance Scenarios**:

1. **Given** una cuenta activa, **When** crea una categoria de tipo gasto con nombre valido, **Then** la categoria queda disponible para futuras transacciones.
2. **Given** una categoria ya existente para un tipo, **When** intenta crear otra con el mismo nombre y tipo, **Then** el sistema rechaza la operacion por duplicidad.

---

### User Story 3 - Vincular identidad de Telegram (Priority: P3)

Como usuario que usa bot de Telegram, quiero vincular mi identidad de Telegram a mi cuenta para operar sin ambiguedad de identidad.

**Why this priority**: Es clave para canal bot, pero puede incorporarse tras asegurar persistencia transaccional y categorias.

**Independent Test**: Puede probarse vinculando un `telegram_id` valido a un usuario y verificando unicidad y trazabilidad de la vinculacion.

**Acceptance Scenarios**:

1. **Given** un usuario existente sin vinculacion activa, **When** vincula su `telegram_id`, **Then** el sistema registra la vinculacion activa para ese usuario.
2. **Given** un `telegram_id` ya vinculado, **When** otro usuario intenta usarlo, **Then** el sistema rechaza la vinculacion por conflicto de identidad.

### Edge Cases

- Que ocurre cuando se intenta registrar una transaccion con monto menor o igual a cero.
- Como responde el sistema cuando una transaccion referencia una categoria inexistente o inactiva.
- Que ocurre si se intenta vincular un `telegram_id` invalido (no numerico o no positivo).
- Como se gestiona la consulta de registros marcados como eliminados logicamente.
- Como se evita reutilizar en nuevas transacciones una categoria marcada con eliminacion logica.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST almacenar usuarios con identificador unico, nombre y trazabilidad temporal de alta/modificacion.
- **FR-002**: System MUST permitir el registro de transacciones de tipo ingreso o gasto con monto positivo, fecha operativa y asociacion a usuario.
- **FR-003**: System MUST permitir clasificar transacciones mediante categorias tipadas (ingreso/gasto) bajo un modelo mixto: categorias globales del sistema y categorias personalizadas por usuario.
- **FR-004**: System MUST impedir inconsistencias referenciales entre usuarios, categorias y transacciones.
- **FR-005**: System MUST mantener historial auditable con marcas temporales de creacion y actualizacion en entidades de negocio.
- **FR-006**: System MUST soportar eliminacion logica de registros para preservar trazabilidad historica.
- **FR-011**: System MUST conservar la referencia historica de categoria en transacciones existentes cuando una categoria sea eliminada logicamente, y MUST impedir su seleccion en nuevas transacciones.
- **FR-012**: System MUST restringir categorias personalizadas al usuario propietario y MUST permitir que categorias globales sean visibles y utilizables por todos los usuarios.
- **FR-013**: System MUST operar con una moneda unica configurada a nivel de sistema para todas las transacciones en esta version.
- **FR-014**: System MUST registrar eventos de auditoria para inserciones, actualizaciones y eliminaciones logicas en `transactions`, `categories` y `user_telegram`, incluyendo actor, timestamp, operacion y antes/despues cuando aplique.
- **FR-007**: System MUST registrar vinculaciones entre usuario interno y `telegram_id`, garantizando unicidad de identidad externa.
- **FR-008**: System MUST validar reglas criticas de datos en la propia base (monto positivo, identificadores validos, campos obligatorios).
- **FR-009**: System MUST permitir metadatos semiestructurados en transacciones para casos de uso futuros sin romper el modelo principal.
- **FR-010**: System MUST operar bajo esquema gestionado por migraciones versionadas y prohibir cambios manuales directos en ambientes desplegados.

### Constitution Alignment *(mandatory)*

- **CA-001 Architecture**: El modelo de datos central sera consumido por `services/`; handlers de bot/API solo orquestan entradas y salidas.
- **CA-002 Data Integrity**: Montos monetarios se mantienen con precision de dos decimales y la identidad Telegram se resuelve por `telegram_id`.
- **CA-003 Validation**: Se definiran validaciones de entrada para comandos del bot, cuerpos API y configuracion de entorno antes de tocar persistencia.
- **CA-004 Data Access**: El acceso de aplicacion a base se hara por la capa de datos definida por el proyecto y cualquier SQL directo quedara acotado a migraciones.
- **CA-005 Testing**: Se cubriran reglas de persistencia con pruebas unitarias de servicios y pruebas de integracion en bot/API para operaciones clave.

### Key Entities *(include if feature involves data)*

- **User**: Representa la cuenta principal del sistema; contiene identidad base, datos de contacto opcionales y trazabilidad temporal.
- **UserTelegramLink**: Representa la vinculacion entre cuenta interna y usuario de Telegram, con estado de vinculacion activo/historico.
- **Category**: Representa una clasificacion de movimientos financieros con tipo contable (ingreso o gasto) y ambito de pertenencia (global del sistema o personalizada por usuario), incluyendo regla de visibilidad por propietario para categorias personalizadas.
- **Transaction**: Representa un movimiento financiero individual asociado a un usuario y, opcionalmente, a una categoria.
- **AuditEvent**: Representa la bitacora inmutable de cambios criticos en entidades auditadas, con referencia de entidad, tipo de operacion, actor y detalle del cambio.

## Assumptions

- El sistema inicia con un conjunto minimo de categorias base y permite ampliar catalogo por usuario o por configuracion global.
- Las fechas operativas de transacciones se registran en calendario local del negocio y no deben adelantarse de forma irreal.
- El historial no se elimina fisicamente en operaciones comunes; se usa eliminacion logica para mantener trazabilidad.
- La moneda base del sistema se define una sola vez por entorno y aplica a todas las cuentas y transacciones.
- La bitacora de auditoria es inmutable y no se modifica desde flujos operativos normales.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de transacciones creadas validas quedan persistidas con usuario asociado y pueden consultarse sin perdida de campos obligatorios.
- **SC-002**: El 100% de intentos de crear transacciones con monto no valido son rechazados antes de persistirse.
- **SC-003**: El 100% de intentos de duplicar identidad Telegram activa son rechazados por reglas de unicidad.
- **SC-004**: Al menos el 95% de consultas operativas de historial reciente de un usuario retornan en menos de 1 segundo bajo carga nominal del producto.
- **SC-005**: La evolucion del esquema se ejecuta en 100% de despliegues mediante migraciones versionadas sin cambios manuales en base.
- **SC-006**: El 100% de operaciones de escritura sobre entidades auditadas generan un evento de auditoria consistente y consultable.

## Cierre Formal

- **Closed On**: 2026-03-08
- **Closure Notes**:
	- `tasks.md` completo (T001-T047 en estado `[X]`).
	- Gate de compilacion validado (`npm run build` OK).
	- Gate de pruebas validado (`npm test` OK, 10/10).

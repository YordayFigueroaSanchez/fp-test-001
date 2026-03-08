# Research - Base de Datos Inicial

## Decision 1: Modelo de IDs y tipos base
- Decision: Usar `UUID` como PK en entidades de negocio y `BIGINT` para `telegram_id`.
- Rationale: `UUID` desacopla generación de IDs y evita colisiones entre servicios; `telegram_id` requiere rango entero grande nativo.
- Alternatives considered:
  - PK enteras autoincrementales: mas simples, pero menos robustas para integraciones distribuidas.
  - IDs string arbitrarios: mayor flexibilidad, menor eficiencia y riesgo de inconsistencia.

## Decision 2: Precision monetaria
- Decision: Definir montos con `NUMERIC(12,2)` y `CHECK (amount > 0)`.
- Rationale: Cumple constitucion de integridad monetaria y evita errores de redondeo de `float`.
- Alternatives considered:
  - `FLOAT/DOUBLE`: descartado por precision financiera insuficiente.
  - Enteros centesimales: viable, pero complica legibilidad y no sigue directriz constitucional explicita.

## Decision 3: Estrategia de categorias
- Decision: Catalogo mixto (globales + personalizadas por usuario) con visibilidad por propietario.
- Rationale: Balancea arranque rapido con personalizacion sin mezclar datos entre usuarios.
- Alternatives considered:
  - Solo globales: menos flexible para casos reales.
  - Solo personalizadas: mas friccion de onboarding.

## Decision 4: Eliminacion y trazabilidad
- Decision: Aplicar soft delete (`deleted_at`) en entidades de negocio y preservar referencias historicas.
- Rationale: Mantiene consistencia contable y permite reconstruir historial sin hard delete operativo.
- Alternatives considered:
  - Hard delete: mayor riesgo de perdida historica.
  - Reasignacion automatica de categorias eliminadas: agrega complejidad y posibles distorsiones analiticas.

## Decision 5: Auditoria de cambios
- Decision: Registrar eventos de auditoria para `transactions`, `categories` y `user_telegram` en tabla dedicada inmutable.
- Rationale: Permite trazabilidad de cambios criticos y soporte de investigacion/incidentes.
- Alternatives considered:
  - Solo timestamps en tablas principales: insuficiente para reconstruir cambios.
  - Auditoria solo en transacciones: cobertura parcial.

## Decision 6: Indices y rendimiento
- Decision: B-Tree para FKs y filtros frecuentes; GIN para `JSONB` y busqueda textual sobre descripcion.
- Rationale: Optimiza patrones de consulta esperados (historial por usuario/fecha y filtros de metadatos).
- Alternatives considered:
  - Solo B-Tree: peor desempeño en filtros avanzados sobre JSON/texto.
  - Indexacion excesiva inicial: mejora lecturas pero penaliza escrituras sin evidencia de uso.

## Decision 7: Migraciones y gobernanza de esquema
- Decision: Gestionar 100% del esquema con migraciones versionadas (Prisma Migrate), sin cambios manuales en entornos desplegados.
- Rationale: Garantiza reproducibilidad, revision en PR y despliegues auditables.
- Alternatives considered:
  - Cambios manuales ad-hoc: alto riesgo de deriva de esquema.
  - SQL crudo fuera de migraciones: viola constitucion.

## Decision 8: Integracion API/Bot
- Decision: Exponer contratos para operaciones CRUD principales y vincular identidad Telegram siempre por `telegram_id`.
- Rationale: El dominio queda consistente en ambos canales y evita hardcodeo de usuarios.
- Alternatives considered:
  - Resolver por IDs internos desde bot: rompe el principio de trazabilidad por identidad externa.

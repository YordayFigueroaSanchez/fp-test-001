# Bot Contracts (Telegram)

## Command: `/link`
- Purpose: Vincular identidad Telegram con cuenta existente.
- Input:
  - `telegram_id` (contexto del mensaje)
  - opcionales: `username`, `first_name`, `last_name`
- Validation:
  - `telegram_id` debe ser entero positivo.
  - no puede existir vinculacion activa previa para otro usuario.
- Output:
  - exito: confirmacion de vinculacion.
  - error: conflicto de identidad o datos invalidos.
- Side effects:
  - Inserta/actualiza `user_telegram`.
  - Inserta `audit_event` con operacion `insert` o `unlink`/`update` segun caso.

## Command: `/addexpense` y `/addincome`
- Purpose: Registrar transaccion rapida desde bot.
- Input:
  - monto decimal positivo
  - categoria opcional
  - descripcion opcional
  - fecha opcional (si no viene, fecha actual)
- Validation:
  - monto > 0
  - tipo coherente con comando
  - categoria visible para usuario y no eliminada
  - moneda fija del sistema
- Output:
  - exito: confirmacion con monto, categoria y fecha.
  - error: formato invalido, categoria no valida, regla de negocio incumplida.
- Side effects:
  - Inserta `transactions`.
  - Inserta `audit_event` de tipo `insert`.

## Command: `/categories`
- Purpose: Listar categorias visibles para el usuario.
- Input:
  - filtro opcional por tipo (`expense|income`)
- Output:
  - listado de categorias globales + personales del usuario, excluyendo soft deleted.

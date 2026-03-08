-- Telegram link table with uniqueness for active links.
CREATE TABLE IF NOT EXISTS user_telegram (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  telegram_id BIGINT NOT NULL,
  username TEXT,
  first_name TEXT,
  last_name TEXT,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  unlinked_at TIMESTAMPTZ,
  CONSTRAINT chk_user_telegram_positive CHECK (telegram_id > 0)
);

CREATE INDEX IF NOT EXISTS idx_user_telegram_user_id ON user_telegram(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_user_telegram_active_telegram_id
ON user_telegram(telegram_id)
WHERE unlinked_at IS NULL;

-- Performance indexes and audit helpers.
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(user_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_active_user_date ON transactions(user_id, transaction_date DESC)
WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_categories_visible ON categories(scope, owner_user_id, type)
WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_events(entity_name, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_event_at ON audit_events(event_at DESC);

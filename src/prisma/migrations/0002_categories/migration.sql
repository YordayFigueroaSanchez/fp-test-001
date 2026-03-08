-- Categories table and relational constraints.
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('expense','income')),
  scope TEXT NOT NULL CHECK (scope IN ('global','personal')),
  is_system BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT chk_category_scope_owner
    CHECK ((scope = 'global' AND owner_user_id IS NULL) OR (scope = 'personal' AND owner_user_id IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_category_scope_owner_type_name
ON categories(scope, owner_user_id, type, lower(name));

ALTER TABLE transactions
  ADD CONSTRAINT fk_transactions_category
  FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS inventory_items (
  id         TEXT PRIMARY KEY,
  sku        TEXT NOT NULL,
  name       TEXT NOT NULL,
  quantity   INTEGER NOT NULL CHECK (quantity >= 0),
  unitCost   REAL NOT NULL DEFAULT 0,
  category   TEXT NOT NULL DEFAULT '',
  location   TEXT NOT NULL DEFAULT '',
  notes      TEXT NOT NULL DEFAULT '',
  createdAt  TEXT NOT NULL,
  updatedAt  TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_sku ON inventory_items (sku COLLATE NOCASE);

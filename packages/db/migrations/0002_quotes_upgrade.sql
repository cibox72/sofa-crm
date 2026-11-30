-- Aggiornamento tabella quotes per preventivo professionale
ALTER TABLE quotes ADD COLUMN delivery_address TEXT;
ALTER TABLE quotes ADD COLUMN delivery_city TEXT;
ALTER TABLE quotes ADD COLUMN delivery_notes TEXT;
ALTER TABLE quotes ADD COLUMN product_description TEXT;
ALTER TABLE quotes ADD COLUMN discount_type TEXT DEFAULT 'none';
ALTER TABLE quotes ADD COLUMN discount_value REAL DEFAULT 0;
ALTER TABLE quotes ADD COLUMN coupon_code TEXT;
ALTER TABLE quotes ADD COLUMN subtotal REAL DEFAULT 0;
ALTER TABLE quotes ADD COLUMN discount_amount REAL DEFAULT 0;
ALTER TABLE quotes ADD COLUMN final_total REAL DEFAULT 0;
ALTER TABLE quotes ADD COLUMN deposit_amount REAL DEFAULT 0;
ALTER TABLE quotes ADD COLUMN deposit_date TEXT;
ALTER TABLE quotes ADD COLUMN balance_amount REAL DEFAULT 0;
ALTER TABLE quotes ADD COLUMN balance_due_date TEXT;
ALTER TABLE quotes ADD COLUMN signature_url TEXT;
ALTER TABLE quotes ADD COLUMN contract_date TEXT;
ALTER TABLE quotes ADD COLUMN contract_number TEXT;

-- Tabella per tracciare i pagamenti/acconti
CREATE TABLE IF NOT EXISTS quote_payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quote_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  payment_date TEXT NOT NULL,
  payment_method TEXT DEFAULT 'bonifico',
  notes TEXT,
  FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE
);

-- Tabella per le firme digitali
CREATE TABLE IF NOT EXISTS quote_signatures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quote_id INTEGER NOT NULL,
  signature_data TEXT NOT NULL,
  signed_at TEXT DEFAULT (datetime('now')),
  signer_name TEXT,
  FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_quotes_contract ON quotes(contract_number);
CREATE INDEX IF NOT EXISTS idx_quote_payments_quote ON quote_payments(quote_id);

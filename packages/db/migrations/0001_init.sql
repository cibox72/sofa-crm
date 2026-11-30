-- Tabella impostazioni aziendali (per intestazioni PDF)
CREATE TABLE IF NOT EXISTS company_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name TEXT NOT NULL,
  logo_url TEXT,
  address TEXT,
  phone TEXT,
  city TEXT,
  vat_number TEXT,
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Inserimento dati di default (da modificare poi dall'app)
INSERT INTO company_settings (company_name, address, phone, city, vat_number) 
VALUES ('Il Tuo Negozio di Divani', 'Via Roma 1', '02 1234567', 'Milano', 'IT12345678901');

-- Anagrafica Clienti
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  surname TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Prodotti (Divani)
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  dimensions TEXT,
  accessories TEXT,
  colors TEXT,
  price REAL NOT NULL,
  is_published INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Immagini Prodotti (più foto per ogni articolo)
CREATE TABLE IF NOT EXISTS product_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  position INTEGER DEFAULT 0,
  is_primary INTEGER DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Preventivi e Contratti
CREATE TABLE IF NOT EXISTS quotes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quote_number TEXT UNIQUE NOT NULL,
  customer_id INTEGER NOT NULL,
  status TEXT DEFAULT 'draft',
  total_amount REAL NOT NULL,
  notes TEXT,
  whatsapp_token TEXT UNIQUE,
  created_at TEXT DEFAULT (datetime('now')),
  sent_at TEXT,
  accepted_at TEXT,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Righe del Preventivo
CREATE TABLE IF NOT EXISTS quote_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quote_id INTEGER NOT NULL,
  product_id INTEGER,
  description TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  unit_price REAL NOT NULL,
  discount REAL DEFAULT 0,
  total REAL NOT NULL,
  FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Agenda Appuntamenti
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER,
  appointment_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  title TEXT NOT NULL,
  notes TEXT,
  type TEXT DEFAULT 'appuntamento',
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Indici per velocizzare le ricerche
CREATE INDEX IF NOT EXISTS idx_customers_code ON customers(customer_code);
CREATE INDEX IF NOT EXISTS idx_quotes_customer ON quotes(customer_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_products_published ON products(is_published);

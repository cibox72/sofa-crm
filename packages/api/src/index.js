import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono();

// Middleware CORS per permettere al frontend di chiamare l'API
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}));

// Middleware autenticazione admin
app.use('/api/admin/*', async (c, next) => {
  const auth = c.req.header('Authorization');
  const expected = 'Basic ' + btoa(c.env.ADMIN_USER + ':' + c.env.ADMIN_PASS);
  if (auth !== expected) {
    return c.json({ error: 'Non autorizzato' }, 401);
  }
  await next();
});

// ============ LOGIN ============
app.post('/api/admin/login', async (c) => {
  const { user, pass } = await c.req.json();
  if (user === c.env.ADMIN_USER && pass === c.env.ADMIN_PASS) {
    return c.json({ token: btoa(user + ':' + pass) });
  }
  return c.json({ error: 'Credenziali non valide' }, 401);
});

// ============ IMPOSTAZIONI AZIENDALI ============
app.get('/api/admin/company', async (c) => {
  const res = await c.env.DB.prepare('SELECT * FROM company_settings LIMIT 1').first();
  return c.json(res || {});
});

app.put('/api/admin/company', async (c) => {
  const data = await c.req.json();
  await c.env.DB.prepare(`
    UPDATE company_settings 
    SET company_name=?, logo_url=?, address=?, phone=?, city=?, vat_number=?, updated_at=datetime('now')
    WHERE id=1
  `).bind(data.company_name, data.logo_url, data.address, data.phone, data.city, data.vat_number).run();
  return c.json({ success: true });
});

// ============ CLIENTI ============
app.get('/api/admin/customers', async (c) => {
  const res = await c.env.DB.prepare('SELECT * FROM customers ORDER BY created_at DESC').all();
  return c.json(res.results);
});

app.get('/api/admin/customers/:id', async (c) => {
  const res = await c.env.DB.prepare('SELECT * FROM customers WHERE id=?').bind(c.req.param('id')).first();
  return c.json(res);
});

app.post('/api/admin/customers', async (c) => {
  const data = await c.req.json();
  const last = await c.env.DB.prepare('SELECT customer_code FROM customers ORDER BY id DESC LIMIT 1').first();
  const nextNum = last ? parseInt(last.customer_code.split('-')[1]) + 1 : 1;
  const code = 'C-' + String(nextNum).padStart(4, '0');
  
  await c.env.DB.prepare(`
    INSERT INTO customers (customer_code, name, surname, email, phone, address, city, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(code, data.name, data.surname, data.email, data.phone, data.address, data.city, data.notes).run();
  
  return c.json({ customer_code: code });
});

app.put('/api/admin/customers/:id', async (c) => {
  const data = await c.req.json();
  await c.env.DB.prepare(`
    UPDATE customers SET name=?, surname=?, email=?, phone=?, address=?, city=?, notes=?
    WHERE id=?
  `).bind(data.name, data.surname, data.email, data.phone, data.address, data.city, data.notes, c.req.param('id')).run();
  return c.json({ success: true });
});

app.delete('/api/admin/customers/:id', async (c) => {
  await c.env.DB.prepare('DELETE FROM customers WHERE id=?').bind(c.req.param('id')).run();
  return c.json({ success: true });
});

// ============ PRODOTTI ============
app.get('/api/admin/products', async (c) => {
  const res = await c.env.DB.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
  return c.json(res.results);
});

app.get('/api/admin/products/:id', async (c) => {
  const product = await c.env.DB.prepare('SELECT * FROM products WHERE id=?').bind(c.req.param('id')).first();
  const images = await c.env.DB.prepare('SELECT * FROM product_images WHERE product_id=? ORDER BY position').bind(c.req.param('id')).all();
  return c.json({ ...product, images: images.results });
});

app.post('/api/admin/products', async (c) => {
  const data = await c.req.json();
  const last = await c.env.DB.prepare('SELECT sku FROM products ORDER BY id DESC LIMIT 1').first();
  const nextNum = last ? parseInt(last.sku.split('-')[1]) + 1 : 1;
  const sku = 'P-' + String(nextNum).padStart(4, '0');
  
  await c.env.DB.prepare(`
    INSERT INTO products (sku, name, description, dimensions, accessories, colors, price, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(sku, data.name, data.description, data.dimensions, data.accessories, data.colors, data.price, data.is_published || 0).run();
  
  return c.json({ sku });
});

app.put('/api/admin/products/:id', async (c) => {
  const data = await c.req.json();
  await c.env.DB.prepare(`
    UPDATE products SET name=?, description=?, dimensions=?, accessories=?, colors=?, price=?, is_published=?
    WHERE id=?
  `).bind(data.name, data.description, data.dimensions, data.accessories, data.colors, data.price, data.is_published, c.req.param('id')).run();
  return c.json({ success: true });
});

app.delete('/api/admin/products/:id', async (c) => {
  await c.env.DB.prepare('DELETE FROM products WHERE id=?').bind(c.req.param('id')).run();
  return c.json({ success: true });
});

// ============ IMMAGINI PRODOTTI (upload su R2) ============
app.post('/api/admin/products/:id/images', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('image');
  const position = parseInt(formData.get('position') || '0');
  const isPrimary = formData.get('is_primary') === 'true';
  
  if (!file) return c.json({ error: 'File mancante' }, 400);
  
  const key = `products/${c.req.param('id')}/${Date.now()}-${file.name}`;
  await c.env.BUCKET.put(key, file);
  
  if (isPrimary) {
    await c.env.DB.prepare('UPDATE product_images SET is_primary=0 WHERE product_id=?').bind(c.req.param('id')).run();
  }
  
  await c.env.DB.prepare(`
    INSERT INTO product_images (product_id, image_url, position, is_primary)
    VALUES (?, ?, ?, ?)
  `).bind(c.req.param('id'), key, position, isPrimary ? 1 : 0).run();
  
  return c.json({ key });
});

app.delete('/api/admin/products/:productId/images/:imageId', async (c) => {
  const image = await c.env.DB.prepare('SELECT image_url FROM product_images WHERE id=?').bind(c.req.param('imageId')).first();
  if (image) {
    await c.env.BUCKET.delete(image.image_url);
  }
  await c.env.DB.prepare('DELETE FROM product_images WHERE id=?').bind(c.req.param('imageId')).run();
  return c.json({ success: true });
});

// ============ PREVENTIVI ============
app.get('/api/admin/quotes', async (c) => {
  const res = await c.env.DB.prepare(`
    SELECT q.*, c.name as customer_name, c.surname as customer_surname 
    FROM quotes q LEFT JOIN customers c ON q.customer_id=c.id 
    ORDER BY q.created_at DESC
  `).all();
  return c.json(res.results);
});

app.get('/api/admin/quotes/:id', async (c) => {
  const quote = await c.env.DB.prepare('SELECT * FROM quotes WHERE id=?').bind(c.req.param('id')).first();
  const items = await c.env.DB.prepare('SELECT * FROM quote_items WHERE quote_id=?').bind(c.req.param('id')).all();
  return c.json({ ...quote, items: items.results });
});

app.post('/api/admin/quotes', async (c) => {
  const data = await c.req.json();
  const year = new Date().getFullYear();
  const last = await c.env.DB.prepare("SELECT quote_number FROM quotes WHERE quote_number LIKE ? ORDER BY id DESC LIMIT 1").bind(`Q-${year}-%`).first();
  const nextNum = last ? parseInt(last.quote_number.split('-')[2]) + 1 : 1;
  const number = `Q-${year}-${String(nextNum).padStart(4, '0')}`;
  
  const token = crypto.randomUUID();
  await c.env.DB.prepare(`
    INSERT INTO quotes (quote_number, customer_id, status, total_amount, notes, whatsapp_token)
    VALUES (?, ?, 'draft', ?, ?, ?)
  `).bind(number, data.customer_id, data.total_amount, data.notes, token).run();
  
  const quote = await c.env.DB.prepare('SELECT id FROM quotes WHERE quote_number=?').bind(number).first();
  
  for (const item of data.items) {
    await c.env.DB.prepare(`
      INSERT INTO quote_items (quote_id, product_id, description, quantity, unit_price, discount, total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(quote.id, item.product_id, item.description, item.quantity, item.unit_price, item.discount, item.total).run();
  }
  
  return c.json({ quote_number: number, whatsapp_token: token });
});

app.put('/api/admin/quotes/:id', async (c) => {
  const data = await c.req.json();
  await c.env.DB.prepare(`
    UPDATE quotes SET customer_id=?, total_amount=?, notes=? WHERE id=?
  `).bind(data.customer_id, data.total_amount, data.notes, c.req.param('id')).run();
  
  await c.env.DB.prepare('DELETE FROM quote_items WHERE quote_id=?').bind(c.req.param('id')).run();
  for (const item of data.items) {
    await c.env.DB.prepare(`
      INSERT INTO quote_items (quote_id, product_id, description, quantity, unit_price, discount, total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(c.req.param('id'), item.product_id, item.description, item.quantity, item.unit_price, item.discount, item.total).run();
  }
  return c.json({ success: true });
});

app.delete('/api/admin/quotes/:id', async (c) => {
  await c.env.DB.prepare('DELETE FROM quotes WHERE id=?').bind(c.req.param('id')).run();
  return c.json({ success: true });
});

// Invio preventivo via WhatsApp
app.post('/api/admin/quotes/:id/send-whatsapp', async (c) => {
  const quote = await c.env.DB.prepare(`
    SELECT q.*, c.name, c.surname, c.phone 
    FROM quotes q JOIN customers c ON q.customer_id=c.id 
    WHERE q.id=?
  `).bind(c.req.param('id')).first();
  
  if (!quote) return c.json({ error: 'Preventivo non trovato' }, 404);
  
  const acceptUrl = `${c.env.SHOP_URL}/accept/${quote.whatsapp_token}`;
  const message = `Gentile ${quote.name} ${quote.surname},\n\nEcco il preventivo ${quote.quote_number}.\nTotale: EUR ${quote.total_amount.toFixed(2)}\n\nPer accettare: ${acceptUrl}`;
  const waLink = `https://wa.me/${quote.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
  
  await c.env.DB.prepare("UPDATE quotes SET status='sent', sent_at=datetime('now') WHERE id=?").bind(c.req.param('id')).run();
  
  return c.json({ waLink });
});

// ============ APPUNTAMENTI ============
app.get('/api/admin/appointments', async (c) => {
  const date = c.req.query('date');
  let query = 'SELECT a.*, c.name, c.surname FROM appointments a LEFT JOIN customers c ON a.customer_id=c.id';
  const params = [];
  if (date) {
    query += ' WHERE a.appointment_date=?';
    params.push(date);
  }
  query += ' ORDER BY a.start_time';
  const res = await c.env.DB.prepare(query).bind(...params).all();
  return c.json(res.results);
});

app.post('/api/admin/appointments', async (c) => {
  const data = await c.req.json();
  await c.env.DB.prepare(`
    INSERT INTO appointments (customer_id, appointment_date, start_time, end_time, title, notes, type)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(data.customer_id, data.appointment_date, data.start_time, data.end_time, data.title, data.notes, data.type).run();
  return c.json({ success: true });
});

app.put('/api/admin/appointments/:id', async (c) => {
  const data = await c.req.json();
  await c.env.DB.prepare(`
    UPDATE appointments SET customer_id=?, appointment_date=?, start_time=?, end_time=?, title=?, notes=?, type=?
    WHERE id=?
  `).bind(data.customer_id, data.appointment_date, data.start_time, data.end_time, data.title, data.notes, data.type, c.req.param('id')).run();
  return c.json({ success: true });
});

app.delete('/api/admin/appointments/:id', async (c) => {
  await c.env.DB.prepare('DELETE FROM appointments WHERE id=?').bind(c.req.param('id')).run();
  return c.json({ success: true });
});

// ============ BACKUP ============
app.get('/api/admin/backup', async (c) => {
  const tables = ['company_settings', 'customers', 'products', 'product_images', 'quotes', 'quote_items', 'appointments'];
  const backup = {};
  for (const table of tables) {
    const res = await c.env.DB.prepare(`SELECT * FROM ${table}`).all();
    backup[table] = res.results;
  }
  return c.json(backup);
});

app.post('/api/admin/restore', async (c) => {
  const data = await c.req.json();
  for (const [table, rows] of Object.entries(data)) {
    await c.env.DB.prepare(`DELETE FROM ${table}`).run();
    for (const row of rows) {
      const cols = Object.keys(row).join(', ');
      const vals = Object.values(row);
      const placeholders = vals.map(() => '?').join(', ');
      await c.env.DB.prepare(`INSERT INTO ${table} (${cols}) VALUES (${placeholders})`).bind(...vals).run();
    }
  }
  return c.json({ success: true });
});

// ============ NEGOZIO PUBBLICO ============
app.get('/api/shop/products', async (c) => {
  const products = await c.env.DB.prepare('SELECT * FROM products WHERE is_published=1 ORDER BY created_at DESC').all();
  const results = [];
  for (const p of products.results) {
    const images = await c.env.DB.prepare('SELECT * FROM product_images WHERE product_id=? ORDER BY position').bind(p.id).all();
    results.push({ ...p, images: images.results });
  }
  return c.json(results);
});

app.get('/api/shop/products/:id', async (c) => {
  const product = await c.env.DB.prepare('SELECT * FROM products WHERE id=? AND is_published=1').bind(c.req.param('id')).first();
  if (!product) return c.json({ error: 'Prodotto non trovato' }, 404);
  const images = await c.env.DB.prepare('SELECT * FROM product_images WHERE product_id=? ORDER BY position').bind(c.req.param('id')).all();
  return c.json({ ...product, images: images.results });
});

// Accettazione preventivo da WhatsApp
app.get('/api/shop/accept/:token', async (c) => {
  const quote = await c.env.DB.prepare("SELECT * FROM quotes WHERE whatsapp_token=? AND status='sent'").bind(c.req.param('token')).first();
  if (!quote) return c.html('<h1>Link non valido o già utilizzato.</h1>');
  await c.env.DB.prepare("UPDATE quotes SET status='contract', accepted_at=datetime('now') WHERE id=?").bind(quote.id).run();
  return c.html('<h1>Grazie! Il preventivo è stato accettato e trasformato in contratto.</h1>');
});

export default app;

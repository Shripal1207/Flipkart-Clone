require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const { db, initDb } = require('./db');

initDb();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const GUEST_USER_ID = 1;

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

function getAuthUserId(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return GUEST_USER_ID;
  const token = auth.slice(7).trim();
  const session = db.data.sessions.find((s) => s.token === token);
  return session ? session.user_id : GUEST_USER_ID;
}

// ---------- Auth ----------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  const d = db.data;
  d.users = d.users || [];
  d.sessions = d.sessions || [];
  d._id = d._id || { users: 1 };
  const existing = d.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (existing) return res.status(400).json({ error: 'Email already registered' });
  const id = d._id.users++;
  const user = {
    id,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    password_hash: hashPassword(password),
  };
  d.users.push(user);
  const token = crypto.randomBytes(24).toString('hex');
  d.sessions.push({ token, user_id: id });
  db.save();
  res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const d = db.data;
  d.sessions = d.sessions || [];
  const user = d.users.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
  if (!user || user.password_hash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  d.sessions.push({ token, user_id: user.id });
  db.save();
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.get('/api/auth/me', (req, res) => {
  const userId = getAuthUserId(req);
  if (userId === GUEST_USER_ID) return res.json({ user: null });
  const user = db.data.users.find((u) => u.id === userId);
  if (!user) return res.json({ user: null });
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    db.data.sessions = (db.data.sessions || []).filter((s) => s.token !== token);
    db.save();
  }
  res.json({ ok: true });
});

// ---------- Categories ----------
app.get('/api/categories', (req, res) => {
  const list = db.data.categories.slice().sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  res.json(list);
});

// ---------- Products ----------
app.get('/api/products', (req, res) => {
  const { category, search } = req.query;
  let list = db.data.products.slice();
  const catMap = Object.fromEntries(db.data.categories.map((c) => [c.id, c]));
  if (category) list = list.filter((p) => String(p.category_id) === String(category));
  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(term) ||
        (p.description || '').toLowerCase().includes(term)
    );
  }
  const products = list.map((p) => ({
    ...p,
    category_name: catMap[p.category_id]?.name,
    images: typeof p.images === 'string' ? (p.images ? JSON.parse(p.images) : []) : p.images || [],
    specs: typeof p.specs === 'string' ? (p.specs ? JSON.parse(p.specs) : {}) : p.specs || {},
  }));
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const p = db.data.products.find((x) => x.id === id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  const cat = db.data.categories.find((c) => c.id === p.category_id);
  res.json({
    ...p,
    category_name: cat?.name,
    images: typeof p.images === 'string' ? (p.images ? JSON.parse(p.images) : []) : p.images || [],
    specs: typeof p.specs === 'string' ? (p.specs ? JSON.parse(p.specs) : {}) : p.specs || {},
  });
});

// ---------- Cart ----------
app.get('/api/cart', (req, res) => {
  const userId = getAuthUserId(req);
  const items = db.data.cart_items
    .filter((c) => c.user_id === userId)
    .map((ci) => {
      const p = db.data.products.find((x) => x.id === ci.product_id);
      if (!p) return null;
      return {
        id: ci.id,
        product_id: ci.product_id,
        quantity: ci.quantity,
        name: p.name,
        price: p.price,
        images: typeof p.images === 'string' ? (p.images ? JSON.parse(p.images) : []) : p.images || [],
        stock: p.stock,
      };
    })
    .filter(Boolean);
  res.json(items);
});

app.post('/api/cart', (req, res) => {
  const userId = getAuthUserId(req);
  const { product_id, quantity = 1 } = req.body;
  const existing = db.data.cart_items.find((c) => c.user_id === userId && c.product_id === product_id);
  if (existing) {
    existing.quantity += quantity;
    db.save();
    return res.json({ id: existing.id, quantity: existing.quantity });
  }
  const id = nextId('cart_items');
  db.data.cart_items.push({
    id,
    user_id: userId,
    product_id: product_id,
    quantity,
  });
  db.save();
  res.status(201).json({ id, quantity });
});

function nextId(table) {
  const d = db.data;
  d._id = d._id || {};
  d._id[table] = (d._id[table] || 0) + 1;
  return d._id[table];
}

app.put('/api/cart/:id', (req, res) => {
  const userId = getAuthUserId(req);
  const id = parseInt(req.params.id, 10);
  const { quantity } = req.body;
  const ci = db.data.cart_items.find((c) => c.id === id && c.user_id === userId);
  if (!ci) return res.status(404).json({ error: 'Not found' });
  if (quantity < 1) {
    db.data.cart_items = db.data.cart_items.filter((c) => c.id !== id);
    db.save();
    return res.json({ deleted: true });
  }
  ci.quantity = quantity;
  db.save();
  res.json({ quantity });
});

app.delete('/api/cart/:id', (req, res) => {
  const userId = getAuthUserId(req);
  const id = parseInt(req.params.id, 10);
  db.data.cart_items = db.data.cart_items.filter((c) => c.id !== id || c.user_id !== userId);
  db.save();
  res.json({ deleted: true });
});

// ---------- Wishlist ----------
app.get('/api/wishlist', (req, res) => {
  const userId = getAuthUserId(req);
  const items = (db.data.wishlist_items || [])
    .filter((w) => w.user_id === userId)
    .map((w) => {
      const p = db.data.products.find((x) => x.id === w.product_id);
      if (!p) return null;
      const images = typeof p.images === 'string' ? (p.images ? JSON.parse(p.images) : []) : p.images || [];
      return {
        id: w.id,
        product_id: p.id,
        name: p.name,
        price: p.price,
        mrp: p.mrp,
        rating: p.rating,
        rating_count: p.rating_count,
        images,
        stock: p.stock,
      };
    })
    .filter(Boolean);
  res.json(items);
});

app.post('/api/wishlist', (req, res) => {
  const userId = getAuthUserId(req);
  const { product_id } = req.body || {};
  if (product_id == null) return res.status(400).json({ error: 'product_id is required' });
  const p = db.data.products.find((x) => x.id === Number(product_id));
  if (!p) return res.status(404).json({ error: 'Product not found' });
  const existing = (db.data.wishlist_items || []).find((w) => w.user_id === userId && w.product_id === p.id);
  if (existing) return res.status(201).json({ id: existing.id });
  const id = nextId('wishlist_items');
  db.data.wishlist_items = db.data.wishlist_items || [];
  db.data.wishlist_items.push({ id, user_id: userId, product_id: p.id });
  db.save();
  res.status(201).json({ id });
});

app.delete('/api/wishlist/:id', (req, res) => {
  const userId = getAuthUserId(req);
  const id = parseInt(req.params.id, 10);
  db.data.wishlist_items = (db.data.wishlist_items || []).filter((w) => w.id !== id || w.user_id !== userId);
  db.save();
  res.json({ deleted: true });
});

// ---------- Orders ----------
function generateOrderNumber() {
  return 'ORD' + Date.now() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

app.post('/api/orders', (req, res) => {
  const userId = getAuthUserId(req);
  const body = req.body;
  const cartItems = db.data.cart_items
    .filter((c) => c.user_id === userId)
    .map((ci) => {
      const p = db.data.products.find((x) => x.id === ci.product_id);
      return p ? { ...ci, name: p.name, price: p.price } : null;
    })
    .filter(Boolean);

  if (cartItems.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  // Check stock before placing order
  for (const item of cartItems) {
    const product = db.data.products.find((p) => Number(p.id) === Number(item.product_id));
    const stock = product && typeof product.stock === 'number' ? product.stock : 0;
    if (item.quantity > stock) {
      return res.status(400).json({
        error: `Not enough stock for "${item.name}". Available: ${stock}, requested: ${item.quantity}`,
      });
    }
  }

  const total_amount = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const order_number = generateOrderNumber();
  const orderId = nextId('orders');

  db.data.orders.push({
    id: orderId,
    user_id: userId,
    order_number,
    total_amount,
    status: 'placed',
    shipping_name: body.shipping_name,
    shipping_phone: body.shipping_phone,
    shipping_address: body.shipping_address,
    shipping_city: body.shipping_city,
    shipping_state: body.shipping_state,
    shipping_pincode: body.shipping_pincode,
    created_at: new Date().toISOString(),
  });

  const products = db.data.products;

  cartItems.forEach((item) => {
    db.data.order_items.push({
      id: nextId('order_items'),
      order_id: orderId,
      product_id: item.product_id,
      product_name: item.name,
      price: item.price,
      quantity: item.quantity,
    });
    // Reduce product stock (match by id; update by index so change persists to file)
    const pid = Number(item.product_id);
    const idx = products.findIndex((p) => Number(p.id) === pid);
    if (idx !== -1 && typeof products[idx].stock === 'number') {
      products[idx].stock = Math.max(0, products[idx].stock - item.quantity);
    }
  });

  db.data.cart_items = db.data.cart_items.filter((c) => c.user_id !== userId);
  db.save();

  res.status(201).json({
    order_id: orderId,
    order_number,
    total_amount,
  });
});

app.get('/api/orders', (req, res) => {
  const userId = getAuthUserId(req);
  const list = db.data.orders.filter((o) => o.user_id === userId);
  list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  res.json(list);
});

app.get('/api/orders/:id', (req, res) => {
  const userId = getAuthUserId(req);
  const id = parseInt(req.params.id, 10);
  const order = db.data.orders.find((o) => o.id === id && o.user_id === userId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const items = db.data.order_items.filter((i) => i.order_id === id);
  res.json({ ...order, items });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

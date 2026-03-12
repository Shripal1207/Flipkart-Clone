# Flipkart Clone – Full Project Snapshot

This file contains every source file in the project (as of the last save).  
Excluded: `node_modules`, `.next`, `data.json`, `package-lock.json`.

---

## server/index.js

```javascript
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
```

---

## server/db.js

```javascript
/**
 * File-based JSON store (no native deps). Schema is compatible with PostgreSQL.
 */
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.json');

function load() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return {
      categories: [],
      products: [],
      cart_items: [],
      orders: [],
      order_items: [],
      users: [],
      sessions: [],
      _id: { categories: 1, products: 1, cart_items: 1, orders: 1, order_items: 1, users: 1 },
    };
  }
}

function save(data) {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  } catch (_) {}
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 0), 'utf8');
}

const db = {
  _data: null,
  get data() {
    if (!this._data) this._data = load();
    return this._data;
  },
  save() {
    save(this._data);
  },
};

function initDb() {
  const d = db.data;
  d._id = d._id || { categories: 1, products: 1, cart_items: 1, orders: 1, order_items: 1, users: 1 };
  d.users = d.users || [];
  d.sessions = d.sessions || [];
  db.save();
}

module.exports = { db, initDb };
```

---

## server/seed.js

*(Content truncated in snapshot – file seeds 20 products with Unsplash images. See repo for full array.)*

---

## server/add-products.js

*(Adds 10 extra products to existing data.json. See repo for full content.)*

---

## server/package.json

```json
{
  "name": "flipkart-clone-server",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "node -e \"require('child_process').spawn('npx', ['nodemon', 'index.js'], {stdio: 'inherit'})\"",
    "seed": "node seed.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.18.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

---

## server/restart-server.ps1

```powershell
# Stop any process using port 5000, then start the backend
$conn = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn) {
  Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 1
}
Set-Location $PSScriptRoot
node index.js
```

---

## client/package.json

```json
{
  "name": "client",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "next": "16.1.6",
    "react": "19.2.3",
    "react-dom": "19.2.3"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "eslint": "^9",
    "eslint-config-next": "16.1.6",
    "tailwindcss": "^4"
  }
}
```

---

## client/next.config.js

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { hostname: 'via.placeholder.com' },
    ],
  },
};

export default nextConfig;
```

---

## client/postcss.config.mjs

```javascript
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

---

## client/app/layout.js

```javascript
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Flipkart Clone - Online Shopping",
  description: "E-commerce clone with product browsing, cart, and orders",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-[#172337] text-gray-400 py-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 text-center text-sm">
              <p>Flipkart Clone — Demo E-commerce Project</p>
              <p className="mt-2">Products and brands are for demonstration only.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
```

---

## client/app/globals.css

```css
@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}
```

---

## client/app/page.js

```javascript
import { Suspense } from 'react';
import ProductListing from '@/components/ProductListing';

function ListingFallback() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {[...Array(10)].map((_, i) => (
        <div key={i} className="bg-white rounded shadow p-4 animate-pulse">
          <div className="aspect-square bg-gray-200 rounded mb-3" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}

export default function Home({ searchParams }) {
  const search = typeof searchParams?.search === 'string' ? searchParams.search : '';
  const category = typeof searchParams?.category === 'string' ? searchParams.category : '';
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Suspense fallback={<ListingFallback />}>
        <ProductListing initialSearch={search} initialCategory={category} />
      </Suspense>
    </div>
  );
}
```

---

## client/app/cart/page.js

```javascript
import CartPage from '@/components/CartPage';

export default function Cart() {
  return <CartPage />;
}
```

---

## client/app/checkout/page.js

```javascript
import CheckoutPage from '@/components/CheckoutPage';

export default function Checkout() {
  return <CheckoutPage />;
}
```

---

## client/app/login/page.js

*(Login form – email, password, api.auth.login, redirect. See repo.)*

---

## client/app/register/page.js

*(Register form – name, email, password, api.auth.register, redirect. See repo.)*

---

## client/app/orders/page.js

*(My Orders list – api.orders.list(), links to /order/:id. See repo.)*

---

## client/app/order/[id]/page.js

```javascript
'use client';

import { useParams, useSearchParams } from 'next/navigation';
import OrderDetail from '@/components/OrderDetail';

export default function OrderPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params?.id;
  const orderNumber = searchParams?.get('order_number');
  const showSuccessBanner = Boolean(orderNumber);

  return <OrderDetail orderId={orderId} showSuccessBanner={showSuccessBanner} />;
}
```

---

## client/app/product/[id]/page.js

```javascript
import ProductDetail from '@/components/ProductDetail';

export default async function ProductPage({ params }) {
  const { id } = await params;
  return <ProductDetail productId={id} />;
}
```

---

## client/lib/api.js

*(API client: getToken, setToken, fetchApi with Authorization, api.auth, api.cart, api.orders, api.products, api.categories. See repo.)*

---

## client/context/AuthContext.jsx

*(AuthProvider, useAuth, login, logout, loadUser from api.auth.me. See repo.)*

---

## client/components/Navbar.jsx

*(Header: search, Login/Sign up or Hi+Logout, Orders, Cart. See repo.)*

---

## client/components/ProductListing.jsx

*(Category filters, api.products, ProductCard grid. See repo.)*

---

## client/components/ProductCard.jsx

*(Link to /product/:id, image, discount, rating, price. See repo.)*

---

## client/components/ProductDetail.jsx

*(Product fetch, image, Add to Cart, Buy Now, specs. See repo.)*

---

## client/components/CartPage.jsx

*(Cart list, update quantity, remove, subtotal, Place Order. See repo.)*

---

## client/components/CheckoutPage.jsx

*(Shipping form, order summary, api.orders.create, redirect to /order/:id. See repo.)*

---

## client/components/OrderConfirmation.jsx

*(Success message, order number, delivery info. See repo.)*

---

## client/components/OrderDetail.jsx

*(Full order: number, date, status, address, items, total. See repo.)*

---

## README.md

*(Project overview, setup, API endpoints. See repo.)*

---

**End of snapshot.**  
All edits made in this session are already saved in the project files.  
For the complete contents of any file above marked “See repo”, open that file in your workspace.

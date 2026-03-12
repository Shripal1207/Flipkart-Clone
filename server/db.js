/**
 * File-based JSON store (no native deps). Schema is compatible with PostgreSQL.
 * For production: use PostgreSQL with the same schema (see README).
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
      wishlist_items: [],
      orders: [],
      order_items: [],
      users: [],
      sessions: [],
      _id: { categories: 1, products: 1, cart_items: 1, wishlist_items: 1, orders: 1, order_items: 1, users: 1 },
    };
  }
}

function save(data) {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  } catch (_) {}
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 0), 'utf8');
}

function nextId(data, table) {
  const id = data._id[table] || 1;
  data._id[table] = id + 1;
  return id;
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
  run(fn) {
    const d = this.data;
    const result = fn(d);
    this.save();
    return result;
  },
};

function initDb() {
  const d = db.data;
  const defaultId = { categories: 1, products: 1, cart_items: 1, wishlist_items: 1, orders: 1, order_items: 1, users: 1 };
  d._id = { ...defaultId, ...d._id };
  d.users = d.users || [];
  d.sessions = d.sessions || [];
  d.wishlist_items = d.wishlist_items || [];
  db.save();
}

module.exports = { db, initDb };

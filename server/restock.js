/**
 * Simple script to restock all products in the JSON database.
 * Run with: `node restock.js` from the `server` folder.
 */
const { db, initDb } = require('./db');

// How many units each product should have after restock
const TARGET_STOCK = 50;

initDb();

const count = db.run((data) => {
  if (!Array.isArray(data.products)) return 0;
  let updated = 0;
  for (const p of data.products) {
    if (typeof p.stock !== 'number' || p.stock < TARGET_STOCK) {
      p.stock = TARGET_STOCK;
      updated += 1;
    }
  }
  return updated;
});

console.log(`Restocked ${count} products to at least ${TARGET_STOCK} units.`);


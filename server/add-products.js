/**
 * Add more products to existing data.json (run once: node add-products.js)
 */
const { db, initDb } = require('./db');

initDb();
const d = db.data;

// Skip if we already have 20+ products
if (d.products.length >= 20) {
  console.log('Already have', d.products.length, 'products. Skip.');
  process.exit(0);
}

const catMap = { Electronics: 1, Fashion: 2, 'Home & Kitchen': 3, Books: 4, Sports: 5 };
const newProducts = [
  { category: 'Electronics', name: 'HP 15s Laptop', description: 'Intel Core i5, 8GB RAM, 512GB SSD, 15.6" FHD display. Windows 11.', price: 42999, mrp: 52999, stock: 45, rating: 4.4, rating_count: 18200, images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&q=80'], specs: { RAM: '8GB', Storage: '512GB SSD', Display: '15.6 inch FHD' } },
  { category: 'Electronics', name: 'Noise ColorFit Pro 4 Smartwatch', description: '1.72" display, 100+ watch faces, 7-day battery, SpO2 & heart rate.', price: 2499, mrp: 3999, stock: 120, rating: 4.0, rating_count: 45600, images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80'], specs: { Display: '1.72 inch', Battery: '7 days', WaterResistant: 'IP68' } },
  { category: 'Electronics', name: 'Portronics Harmonics Twins TWS Earbuds', description: 'Bluetooth 5.3, 30hr total playtime, ENC, touch controls.', price: 1299, mrp: 2999, stock: 180, rating: 4.2, rating_count: 32100, images: ['https://images.unsplash.com/photo-1598331668826-20cecc596b86?w=400&q=80'], specs: { Battery: '30hr', Driver: '13mm', Bluetooth: '5.3' } },
  { category: 'Fashion', name: 'Men Casual Laptop Backpack', description: 'Water-resistant, 15" laptop compartment, multiple pockets.', price: 799, mrp: 1499, stock: 95, rating: 4.3, rating_count: 12800, images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80'], specs: { Capacity: '25L', Material: 'Polyester', LaptopSleeve: '15 inch' } },
  { category: 'Fashion', name: 'Women Leather Crossbody Handbag', description: 'Genuine leather, adjustable strap, multiple compartments.', price: 1499, mrp: 2499, stock: 60, rating: 4.5, rating_count: 8400, images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80'], specs: { Material: 'Leather', Closure: 'Zip', Color: 'Brown' } },
  { category: 'Home & Kitchen', name: 'Prestige IRIS 750W Induction Cooktop', description: 'Touch panel, auto shut-off, overheat protection. 1 year warranty.', price: 1299, mrp: 1999, stock: 75, rating: 4.4, rating_count: 28900, images: ['https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=400&q=80'], specs: { Power: '750W', Cooktop: 'Single', Warranty: '1 year' } },
  { category: 'Home & Kitchen', name: 'Cello Opalware Dazzle Dinner Set', description: '27 pieces, microwave safe, break-resistant. Elegant design.', price: 1999, mrp: 2999, stock: 50, rating: 4.2, rating_count: 15600, images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400&q=80'], specs: { Pieces: '27', Material: 'Opalware', MicrowaveSafe: 'Yes' } },
  { category: 'Books', name: 'Rich Dad Poor Dad by Robert Kiyosaki', description: 'Personal finance classic. Bestseller on money and investing.', price: 299, mrp: 450, stock: 250, rating: 4.6, rating_count: 52000, images: ['https://images.unsplash.com/photo-1543002588-b3c82c525b95?w=400&q=80'], specs: { Pages: '336', Language: 'English' } },
  { category: 'Sports', name: 'Boldfit Yoga Mat 6mm with Carry Strap', description: 'Non-slip, eco-friendly TPE, 6mm thick. Includes carry strap.', price: 449, mrp: 899, stock: 110, rating: 4.3, rating_count: 22400, images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&q=80'], specs: { Thickness: '6mm', Material: 'TPE', Length: '183 cm' } },
  { category: 'Sports', name: 'Cello Sierra Stainless Steel Water Bottle 1L', description: 'Leak-proof, BPA free, keeps cold 24hr. Easy to carry.', price: 399, mrp: 599, stock: 200, rating: 4.1, rating_count: 41200, images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=80'], specs: { Capacity: '1L', Material: 'Stainless Steel', Insulated: 'Yes' } },
];

d._id = d._id || {};
let nextId = (d._id.products || d.products.length + 1);
newProducts.forEach((p) => {
  d.products.push({
    id: nextId,
    category_id: catMap[p.category],
    name: p.name,
    description: p.description,
    price: p.price,
    mrp: p.mrp,
    stock: p.stock,
    rating: p.rating,
    rating_count: p.rating_count,
    images: JSON.stringify(p.images),
    specs: JSON.stringify(p.specs),
  });
  nextId++;
});
d._id.products = nextId;
db.save();
console.log('Added', newProducts.length, 'products. Total products:', d.products.length);

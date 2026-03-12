const { db, initDb } = require('./db');

initDb();

const d = db.data;
if (d.products.length > 0) {
  console.log('Database already has products. Skip seed.');
  process.exit(0);
}

const categories = [
  { name: 'Electronics' },
  { name: 'Fashion' },
  { name: 'Home & Kitchen' },
  { name: 'Books' },
  { name: 'Sports' },
];

d._id = d._id || { categories: 1, products: 1, cart_items: 1, orders: 1, order_items: 1 };
categories.forEach((c) => {
  const id = d._id.categories++;
  d.categories.push({ id, name: c.name });
});

const catMap = {};
d.categories.forEach((c) => (catMap[c.name] = c.id));

// High-quality product images (Unsplash, 400px width for clean display)
const products = [
  { category: 'Electronics', name: 'Samsung Galaxy M34 5G', description: '6.5" Super AMOLED, 128GB, 6000mAh battery. 50MP triple camera.', price: 18999, mrp: 22999, stock: 50, rating: 4.3, rating_count: 12450, images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80'], specs: { RAM: '8GB', Storage: '128GB', Display: '6.5 inch' } },
  { category: 'Electronics', name: 'Boat Rockerz 450 Bluetooth Wireless', description: 'Over-ear wireless headphones with 15hr battery.', price: 1499, mrp: 2990, stock: 200, rating: 4.1, rating_count: 89200, images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80'], specs: { Battery: '15hr', Driver: '40mm' } },
  { category: 'Electronics', name: 'Mi 80 cm (32 inch) HD Ready LED Smart TV', description: 'Android TV, Chromecast built-in, 3 HDMI ports.', price: 12999, mrp: 16999, stock: 30, rating: 4.2, rating_count: 45600, images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&q=80'], specs: { Screen: '32 inch', Resolution: 'HD Ready' } },
  { category: 'Fashion', name: 'Men Solid Casual Shirt', description: 'Pure cotton, regular fit, machine washable.', price: 599, mrp: 1299, stock: 150, rating: 4.0, rating_count: 2300, images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&q=80'], specs: { Material: 'Cotton', Fit: 'Regular' } },
  { category: 'Fashion', name: 'Women Running Shoes', description: 'Lightweight, cushioned sole, breathable upper.', price: 899, mrp: 1999, stock: 80, rating: 4.4, rating_count: 5600, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80'], specs: { Size: 'UK 4-8', Material: 'Mesh' } },
  { category: 'Home & Kitchen', name: 'Pigeon Favourite Electric Kettle', description: '1.5 litre, 360° rotational base, dry boil protection.', price: 495, mrp: 695, stock: 120, rating: 4.3, rating_count: 67800, images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400&q=80'], specs: { Capacity: '1.5L', Wattage: '1500W' } },
  { category: 'Home & Kitchen', name: 'Wakefit Bed Sheet Set', description: 'Double bed, 100% cotton, 200 thread count.', price: 999, mrp: 1999, stock: 60, rating: 4.2, rating_count: 12000, images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=80'], specs: { Size: 'Double', Material: 'Cotton' } },
  { category: 'Books', name: 'Atomic Habits by James Clear', description: 'Tiny Changes, Remarkable Results. Bestseller.', price: 399, mrp: 599, stock: 200, rating: 4.7, rating_count: 45000, images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&q=80'], specs: { Pages: '320', Language: 'English' } },
  { category: 'Sports', name: 'Nivia Storm Football', description: 'Size 5, synthetic leather, FIFA approved.', price: 499, mrp: 799, stock: 90, rating: 4.0, rating_count: 8900, images: ['https://images.unsplash.com/photo-1614632537197-38a17061c2bd?w=400&q=80'], specs: { Size: '5', Material: 'Synthetic' } },
  { category: 'Electronics', name: 'Logitech M221 Silent Wireless Mouse', description: 'Whisper-quiet clicks, 18-month battery life.', price: 595, mrp: 895, stock: 300, rating: 4.2, rating_count: 234000, images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&q=80'], specs: { Connectivity: 'Wireless', DPI: '1000' } },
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

products.forEach((p) => {
  const id = d._id.products++;
  d.products.push({
    id,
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
});

db.save();
console.log('Database seeded with', d.categories.length, 'categories and', d.products.length, 'products.');

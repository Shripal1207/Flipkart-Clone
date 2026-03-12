# Flipkart Clone - E-commerce Web Application

A functional e-commerce web application that replicates Flipkart's design and user experience, with product browsing, cart management, and order placement.

## Tech Stack

- **Frontend:** Next.js 16 (React), Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** File-based JSON store (`server/data.json`) — no native deps; schema is compatible with PostgreSQL for production

## Features

### Core (Must Have)
- **Product Listing:** Grid layout, Flipkart-style cards, search by name, filter by category
- **Product Detail:** Image carousel, description & specs, price/stock, Add to Cart, Buy Now
- **Shopping Cart:** View items, update quantity, remove items, subtotal and total summary
- **Order Placement:** Checkout with shipping address form, order summary, place order, confirmation page with Order ID

### Assumptions
- A default user (user_id = 1) is always logged in; no authentication UI.
- Product images use placeholders when no image URL is available (seed data uses paths; you can replace with real image URLs).

## Project Structure

```
flipkart-clone/
├── client/          # Next.js frontend
│   ├── app/         # App Router pages
│   ├── components/  # React components
│   └── lib/         # API client
├── server/          # Express backend
│   ├── index.js     # API routes
│   ├── db.js        # SQLite schema & connection
│   └── seed.js      # Seed categories & products
└── README.md
```

## Database Schema

- **categories:** id, name
- **products:** id, category_id, name, description, price, mrp, stock, rating, rating_count, images (JSON), specs (JSON)
- **cart_items:** id, user_id, product_id, quantity
- **orders:** id, user_id, order_number, total_amount, status, shipping_* fields, created_at
- **order_items:** id, order_id, product_id, product_name, price, quantity

## Setup & Run

### Prerequisites
- Node.js 18+
- npm

### Backend

```bash
cd server
npm install
node seed.js    # Seed database (creates flipkart.db)
npm start       # Runs on http://localhost:5000
```

### Frontend

```bash
cd client
npm install
npm run dev     # Runs on http://localhost:3000
```

Ensure the backend is running so the frontend can load products and cart.

### Environment (optional)
- In `client`, create `.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:5000/api` if your API runs on a different host.
- **Order confirmation email:** In `server`, copy `.env.example` to `.env` and set `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (and optionally `SMTP_PORT`, `MAIL_FROM`). Emails are sent only for **logged-in** users (guest orders are not emailed). If SMTP is not set, orders still succeed; no email is sent.

## Deployment

- **Frontend:** Deploy the `client` folder to Vercel/Netlify. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
- **Backend:** Deploy the `server` folder to Render/Railway/Fly.io. For production, replace SQLite with PostgreSQL and update `db.js` to use a PostgreSQL client with the same schema.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/categories | List categories |
| GET | /api/products?category=&search= | List products (optional filters) |
| GET | /api/products/:id | Get product by ID |
| GET | /api/cart | Get cart items |
| POST | /api/cart | Add to cart (body: product_id, quantity) |
| PUT | /api/cart/:id | Update quantity (body: quantity) |
| DELETE | /api/cart/:id | Remove from cart |
| POST | /api/orders | Place order (body: shipping_* fields) |
| GET | /api/orders | List orders |
| GET | /api/orders/:id | Get order details |

## License

Demo project for educational use.

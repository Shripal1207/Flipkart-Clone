# Flipkart Clone – Project Files (Ordered)

Open the folder in Cursor: **File → Open Folder →** select `flipkart-clone`.

Use **Ctrl+P** (or Cmd+P on Mac) and type a filename to open any file below.

---

## Root
| # | File | Purpose |
|---|------|--------|
| 1 | `README.md` | Setup, tech stack, run instructions |

---

## Server (Backend)
| # | File | Purpose |
|---|------|--------|
| 1 | `server/package.json` | Dependencies and scripts |
| 2 | `server/db.js` | Database (file-based JSON store) |
| 3 | `server/index.js` | Express API (products, cart, orders) |
| 4 | `server/seed.js` | Seed categories and products |
| 5 | `server/data.json` | Stored data (created by app) |

---

## Client (Frontend) – Config & entry
| # | File | Purpose |
|---|------|--------|
| 1 | `client/package.json` | Dependencies and scripts |
| 2 | `client/next.config.js` | Next.js config |
| 3 | `client/app/globals.css` | Global styles |
| 4 | `client/app/layout.js` | Root layout (Navbar + footer) |
| 5 | `client/app/page.js` | Home = product listing page |

---

## Client – App routes (pages)
| # | File | Purpose |
|---|------|--------|
| 6 | `client/app/product/[id]/page.js` | Product detail page |
| 7 | `client/app/cart/page.js` | Cart page |
| 8 | `client/app/checkout/page.js` | Checkout page |
| 9 | `client/app/order/[id]/page.js` | Order confirmation page |

---

## Client – Components
| # | File | Purpose |
|---|------|--------|
| 1 | `client/components/Navbar.jsx` | Header with logo, search, cart |
| 2 | `client/components/ProductCard.jsx` | Single product card on listing |
| 3 | `client/components/ProductListing.jsx` | Grid + filters + search |
| 4 | `client/components/ProductDetail.jsx` | Detail view, carousel, add to cart |
| 5 | `client/components/CartPage.jsx` | Cart items and summary |
| 6 | `client/components/CheckoutPage.jsx` | Address form and place order |
| 7 | `client/components/OrderConfirmation.jsx` | Order success + order ID |

---

## Client – Lib
| # | File | Purpose |
|---|------|--------|
| 1 | `client/lib/api.js` | API client (fetch products, cart, orders) |

---

## Quick open (Ctrl+P / Cmd+P)
Type: `page.js`, `layout.js`, `index.js`, `api.js`, `Navbar`, `ProductCard`, etc.

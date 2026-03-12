# Frontend Overview — How to Explain in an Interview

This doc gives you a short, clear way to walk through the frontend. The UI stays the same; the code is simplified and commented so you can explain it easily.

---

## 1. Tech Stack

- **Next.js (App Router)** — pages under `app/`, layout, and route params.
- **React** — components, `useState`, `useEffect`, Context.
- **Tailwind CSS** — all styling via utility classes.
- **No Redux** — auth in Context; server state via `api` + local state.

---

## 2. Folder Structure (What Each Part Does)

| Path | Purpose |
|------|--------|
| `app/layout.js` | Root layout: Navbar, main, footer. Wraps app in `AuthProvider`. |
| `app/page.js` | Home: hero + product grid. Passes URL search/category to `ProductListing`. |
| `app/product/[id]/page.js` | Product page: gets `id` from URL, renders `ProductDetail`. |
| `app/cart/page.js` | Cart page → `CartPage` component. |
| `app/checkout/page.js` | Checkout → `CheckoutPage` (form + place order). |
| `app/orders/page.js` | My Orders list → fetches orders, links to each order. |
| `app/order/[id]/page.js` | Single order → `OrderDetail`; optional success banner if coming from checkout. |
| `app/login/page.js` | Login form → `api.auth.login`, then store token and user, redirect. |
| `app/register/page.js` | Register → `api.auth.register`, then same as login. |
| `lib/api.js` | **Single API layer**: base URL, auth header, all backend calls (auth, products, cart, orders). |
| `context/AuthContext.jsx` | **Auth state**: current user, login, logout. Used by Navbar and login/register. |
| `components/Navbar.jsx` | Header: logo, search, Login/Sign up or user + Logout, Orders, Cart count. |
| `components/ProductListing.jsx` | Category filters + product grid; filters from URL, fetches products. |
| `components/ProductCard.jsx` | One product tile; links to product page. |
| `components/ProductDetail.jsx` | Product page: image, price, quantity, Add to Cart / Buy Now. |
| `components/CartPage.jsx` | Cart list, quantity update/remove, price summary, Place Order. |
| `components/CheckoutPage.jsx` | Shipping form + order summary; on submit → create order, redirect to order page. |
| `components/OrderDetail.jsx` | Show one order: number, date, status, address, items, total. |

---

## 3. Data Flow (How to Explain)

1. **Auth**  
   Token is in `localStorage`. On load, `AuthProvider` calls `api.auth.me()` if token exists and sets `user`. Login/Register call `api.auth.login/register`, get back token + user, save token and call `login(token, user)`. Navbar uses `useAuth()` to show "Login/Sign up" or "Hi, name" + Logout.

2. **Products**  
   Home URL can have `?search=...&category=...`. `ProductListing` reads these, fetches `api.products({ search, category })` and `api.categories()`, and renders a grid of `ProductCard`. Clicking a category updates the URL and the same effect refetches products.

3. **Cart**  
   Cart is on the server (by user or guest). Navbar fetches `api.cart.list()` to show count. Cart page fetches list, then update/remove call `api.cart.update` / `api.cart.remove` and update local state.

4. **Checkout & Orders**  
   Checkout loads cart via `api.cart.list()`, user fills shipping form, submit calls `api.orders.create(form)`, then redirect to `/order/[id]?order_number=...`. Orders list is `api.orders.list()`; order detail is `api.orders.get(id)`.

---

## 4. Key Points to Say in an Interview

- **“We use one API module”** — All backend calls go through `lib/api.js`: same base URL, auth header from token, JSON. Easy to change backend URL or add interceptors in one place.
- **“Auth is in React Context”** — No global auth library. Token in localStorage; Context holds `user` and `login`/`logout`; layout wraps the app with `AuthProvider`.
- **“Filters live in the URL”** — Search and category are query params. User can bookmark or share filtered views; one effect in `ProductListing` refetches when params change.
- **“Pages are thin”** — Most routes only pass props (e.g. `productId`, `orderId`) to one main component; the component does the data fetching and UI.
- **“Add to Cart and Buy Now share one handler”** — In `ProductDetail`, one function `addToCartThen(redirectPath)` adds to cart then navigates to `/cart` or `/checkout`.

---

## 5. Order of Walk-Through (Suggested)

1. **Layout** — `app/layout.js`: Navbar, main, footer, `AuthProvider`.
2. **API** — `lib/api.js`: `fetchApi`, token, and the `api` object (auth, products, cart, orders).
3. **Auth** — `context/AuthContext.jsx`: how user state and login/logout are provided.
4. **Home** — `app/page.js` → `ProductListing`: URL → filters → fetch products → grid of `ProductCard`.
5. **Product** — `app/product/[id]/page.js` → `ProductDetail`: fetch one product, `addToCartThen('/cart')` or `addToCartThen('/checkout')`.
6. **Cart** — `CartPage`: list from API, update/remove, then link to checkout.
7. **Checkout** — form + `api.orders.create` → redirect to order success.
8. **Orders** — list and detail: `api.orders.list()` and `api.orders.get(id)`.

Use the comments in each file as your script: they summarize what that file does in one or two lines.

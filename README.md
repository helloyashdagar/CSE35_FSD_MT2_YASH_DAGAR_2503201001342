# ShopCart (FSD Practical - project_mt2)

A responsive shopping cart web app built with a React (Vite) frontend and an Express.js backend. Product data is loaded on the backend from `https://dummyjson.com/products`. The React app only talks to the Express server.

## Folder Structure

```text
project_mt2/
├── server/
│   ├── package.json
│   └── server.js
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       ├── api.js
│       ├── App.jsx
│       └── components/
│           ├── Navbar.jsx
│           ├── SearchBar.jsx
│           ├── ProductList.jsx
│           ├── ProductCard.jsx
│           ├── ProductDetailModal.jsx
│           ├── CartDrawer.jsx
│           ├── CartItem.jsx
│           └── CartSummary.jsx
└── README.md
```

## API Endpoints

Base URL: `http://localhost:5001`

(Port `5001` is used instead of `5000` because macOS AirPlay Receiver uses port `5000`.)

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/products` | Get all products |
| GET | `/products/:id` | Get a single product by id |
| GET | `/products/search?q=phone` | Search products by keyword |
| POST | `/cart` | Add an item (`{ "productId": 1, "quantity": 1 }`) |
| GET | `/cart` | Show all items in cart |
| PUT | `/cart/:id` | Update item quantity (`{ "quantity": 2 }`) |
| DELETE | `/cart/:id` | Remove one item from cart |
| DELETE | `/cart/` | Clear the entire cart |
| GET | `/cart/summary` | Get item counts, subtotal, discount, tax, shipping, and total |

## How to Run

### 1. Start the Express server

```bash
cd server
npm install
npm start
```

Server runs on `http://localhost:5001`.

### 2. Start the React frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Quick curl Tests

```bash
curl http://localhost:5001/products
curl "http://localhost:5001/products/search?q=phone"
curl http://localhost:5001/products/1
curl -X POST http://localhost:5001/cart -H "Content-Type: application/json" -d '{"productId": 1, "quantity": 2}'
curl http://localhost:5001/cart
curl -X PUT http://localhost:5001/cart/1 -H "Content-Type: application/json" -d '{"quantity": 3}'
curl http://localhost:5001/cart/summary
curl -X DELETE http://localhost:5001/cart/1
curl -X DELETE http://localhost:5001/cart/
```

## Notes

- Route order in `server.js` matters: `/products/search` is defined before `/products/:id`, and `/cart/summary` is defined before any parameterized `/cart/:id` route.
- Cart data is stored in memory on the Express server, so restarting the server resets the cart.
- Discount rule: 10% off when subtotal is `$100` or more. Shipping is free on orders `$50` and above (otherwise `$5`), with 5% tax.

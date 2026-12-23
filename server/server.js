const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;
const PRODUCTS_API = 'https://dummyjson.com/products';

app.use(cors());
app.use(express.json());

// In-memory cart storage
let cart = [];


function roundPrice(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

async function fetchFromDummyJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const err = new Error('Upstream request failed');
    err.status = response.status;
    throw err;
  }
  return response.json();
}

function buildCartSummary() {
  const uniqueItems = cart.length;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundPrice(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  // 10% discount when order crosses $100
  const discount = subtotal >= 100 ? roundPrice(subtotal * 0.1) : 0;
  const taxableAmount = subtotal - discount;
  const tax = roundPrice(taxableAmount * 0.05);
  const shipping = subtotal === 0 || subtotal >= 50 ? 0 : 5;
  const total = roundPrice(taxableAmount + tax + shipping);

  return {
    uniqueItems,
    totalItems,
    subtotal,
    discount,
    tax,
    shipping,
    total,
  };
}

app.get('/', (req, res) => {
  res.json({ message: 'Shopping cart API is running' });
});

// GET /products - get all products
app.get('/products', async (req, res) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 30;
    const skip = req.query.skip ? Number(req.query.skip) : 0;
    const data = await fetchFromDummyJson(
      `${PRODUCTS_API}?limit=${limit}&skip=${skip}`
    );
    res.json(data);
  } catch (err) {
    console.error('Failed to fetch products:', err.message);
    res.status(502).json({ error: 'Could not load products from source API' });
  }
});

app.get('/products/search', async (req, res) => {
  try {
    const query = (req.query.q || '').trim();
    if (!query) {
      const data = await fetchFromDummyJson(`${PRODUCTS_API}?limit=30`);
      return res.json(data);
    }
    const data = await fetchFromDummyJson(
      `${PRODUCTS_API}/search?q=${encodeURIComponent(query)}`
    );
    res.json(data);
  } catch (err) {
    console.error('Search failed:', err.message);
    res.status(502).json({ error: 'Could not search products' });
  }
});

// GET /products/:id - get single product by id
app.get('/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid product id' });
  }

  try {
    const product = await fetchFromDummyJson(`${PRODUCTS_API}/${id}`);
    res.json(product);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: 'Product not found' });
    }
    console.error('Failed to fetch product:', err.message);
    res.status(502).json({ error: 'Could not load product details' });
  }
});

// GET /cart/summary - must stay above /cart/:id if we ever add GET /cart/:id
app.get('/cart/summary', (req, res) => {
  res.json(buildCartSummary());
});

// GET /cart - show cart items
app.get('/cart', (req, res) => {
  res.json({
    items: cart,
    summary: buildCartSummary(),
  });
});

// POST /cart - add item to cart
app.post('/cart', async (req, res) => {
  const productId = Number(req.body.productId ?? req.body.id);
  const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'A valid productId is required' });
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive integer' });
  }

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    const nextQty = existing.quantity + quantity;
    if (existing.stock && nextQty > existing.stock) {
      return res.status(400).json({
        error: `Only ${existing.stock} units available in stock`,
      });
    }
    existing.quantity = nextQty;
    return res.json({
      message: 'Cart item quantity updated',
      item: existing,
      items: cart,
      summary: buildCartSummary(),
    });
  }

  try {
    const product = await fetchFromDummyJson(`${PRODUCTS_API}/${productId}`);
    if (product.stock && quantity > product.stock) {
      return res.status(400).json({
        error: `Only ${product.stock} units available in stock`,
      });
    }

    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      brand: product.brand || '',
      category: product.category || '',
      stock: product.stock || 0,
      discountPercentage: product.discountPercentage || 0,
      quantity,
    };

    cart.push(newItem);
    res.status(201).json({
      message: 'Item added to cart',
      item: newItem,
      items: cart,
      summary: buildCartSummary(),
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: 'Product not found' });
    }
    console.error('Failed to add item:', err.message);
    res.status(502).json({ error: 'Could not verify product details' });
  }
});

// PUT /cart/:id - update item quantity
app.put('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Quantity must be 0 or a positive integer' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  if (quantity === 0) {
    cart.splice(index, 1);
    return res.json({
      message: 'Item removed from cart',
      items: cart,
      summary: buildCartSummary(),
    });
  }

  const item = cart[index];
  if (item.stock && quantity > item.stock) {
    return res.status(400).json({
      error: `Only ${item.stock} units available in stock`,
    });
  }

  item.quantity = quantity;
  res.json({
    message: 'Quantity updated',
    item,
    items: cart,
    summary: buildCartSummary(),
  });
});

// DELETE /cart/:id - remove one item
app.delete('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  const removed = cart.splice(index, 1)[0];
  res.json({
    message: 'Item deleted from cart',
    removed,
    items: cart,
    summary: buildCartSummary(),
  });
});

// DELETE /cart/ - clear entire cart
app.delete('/cart', (req, res) => {
  cart = [];
  res.json({
    message: 'Cart cleared',
    items: cart,
    summary: buildCartSummary(),
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

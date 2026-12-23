const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// In-memory product store
const products = [];

const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
});

function formatNaira(amount) {
  return nairaFormatter.format(amount);
}

// Helper to validate product payload
function validateProductPayload(body, { partial = false } = {}) {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object'];
  }

  if (!partial || body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      errors.push('name must be a non-empty string');
    }
  }

  if (!partial || body.price !== undefined) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
      errors.push('price must be a non-negative number');
    }
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('description must be a string');
  }

  if (body.inStock !== undefined && typeof body.inStock !== 'boolean') {
    errors.push('inStock must be a boolean');
  }

  return errors;
}

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Product CRUD API is running', currency: 'NGN' });
});

// CREATE a product
app.post('/api/products', (req, res) => {
  const errors = validateProductPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const now = new Date().toISOString();
  const product = {
    id: crypto.randomUUID(),
    name: req.body.name.trim(),
    price: req.body.price,
    currency: 'NGN',
    formattedPrice: formatNaira(req.body.price),
    description: req.body.description ? req.body.description.trim() : '',
    inStock: req.body.inStock !== undefined ? req.body.inStock : true,
    createdAt: now,
    updatedAt: now,
  };

  products.push(product);
  res.status(201).json(product);
});

// GET all products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// GET a product by ID
app.get('/api/products/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// UPDATE a product
app.put('/api/products/:id', (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const errors = validateProductPayload(req.body, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const existing = products[index];
  const nextPrice = req.body.price !== undefined ? req.body.price : existing.price;
  const updated = {
    ...existing,
    ...(req.body.name !== undefined && { name: req.body.name.trim() }),
    price: nextPrice,
    currency: 'NGN',
    formattedPrice: formatNaira(nextPrice),
    ...(req.body.description !== undefined && { description: req.body.description.trim() }),
    ...(req.body.inStock !== undefined && { inStock: req.body.inStock }),
    updatedAt: new Date().toISOString(),
  };

  products[index] = updated;
  res.json(updated);
});

// DELETE a product
app.delete('/api/products/:id', (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const [deleted] = products.splice(index, 1);
  res.json({ message: 'Product deleted successfully', product: deleted });
});

// Handle invalid JSON bodies
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  next(err);
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = { app, products };

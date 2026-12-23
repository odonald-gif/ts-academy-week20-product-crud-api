const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { app, products } = require('../app');

let server;
let baseUrl;

before(() => {
  return new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(() => {
  return new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  products.length = 0;
});

describe('Product CRUD API (NGN)', () => {
  it('POST /api/products creates a product with Naira pricing', async () => {
    const res = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Laptop', price: 850000, description: 'Work laptop' }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.ok(data.id);
    assert.equal(data.name, 'Laptop');
    assert.equal(data.price, 850000);
    assert.equal(data.currency, 'NGN');
    assert.ok(data.formattedPrice.includes('850,000'));
    assert.equal(data.description, 'Work laptop');
    assert.equal(data.inStock, true);
  });

  it('POST /api/products rejects invalid payload', async () => {
    const res = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', price: -5 }),
    });
    assert.equal(res.status, 400);
  });

  it('GET /api/products returns all products', async () => {
    await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Phone', price: 450000 }),
    });
    const res = await fetch(`${baseUrl}/api/products`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.length, 1);
    assert.equal(data[0].name, 'Phone');
    assert.equal(data[0].currency, 'NGN');
  });

  it('GET /api/products/:id returns a product by ID and 404 when missing', async () => {
    const createRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Tablet', price: 320000 }),
    });
    const created = await createRes.json();

    const foundRes = await fetch(`${baseUrl}/api/products/${created.id}`);
    assert.equal(foundRes.status, 200);
    const found = await foundRes.json();
    assert.equal(found.id, created.id);

    const missingRes = await fetch(`${baseUrl}/api/products/nonexistent-id`);
    assert.equal(missingRes.status, 404);
  });

  it('PUT /api/products/:id updates a product and formattedPrice', async () => {
    const createRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Monitor', price: 185000 }),
    });
    const created = await createRes.json();

    const updateRes = await fetch(`${baseUrl}/api/products/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: 165000, inStock: false }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.name, 'Monitor');
    assert.equal(updated.price, 165000);
    assert.equal(updated.currency, 'NGN');
    assert.ok(updated.formattedPrice.includes('165,000'));
    assert.equal(updated.inStock, false);
  });

  it('DELETE /api/products/:id deletes a product', async () => {
    const createRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Keyboard', price: 45000 }),
    });
    const created = await createRes.json();

    const delRes = await fetch(`${baseUrl}/api/products/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    const getRes = await fetch(`${baseUrl}/api/products/${created.id}`);
    assert.equal(getRes.status, 404);
  });
});

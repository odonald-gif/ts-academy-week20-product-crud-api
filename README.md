# Product CRUD API (Express.js)

A simple RESTful Product CRUD API built with **Express.js** using **in-memory storage** and **Nigerian Naira (`NGN`)** pricing.

## Setup & Run

```bash
npm install
npm start
```

The server runs on `http://localhost:3000` (or the port specified in `PORT`).

For auto-reload during development:

```bash
npm run dev
```

## Run Tests

```bash
npm test
```

## Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check |
| `POST` | `/api/products` | Create a new product |
| `GET` | `/api/products` | Get all products |
| `GET` | `/api/products/:id` | Get a product by ID |
| `PUT` | `/api/products/:id` | Update a product by ID |
| `DELETE` | `/api/products/:id` | Delete a product by ID |

### Example Request (`POST /api/products`)

```json
{
  "name": "Laptop",
  "price": 850000,
  "description": "Work laptop",
  "inStock": true
}
```

### Example Response

```json
{
  "id": "...",
  "name": "Laptop",
  "price": 850000,
  "currency": "NGN",
  "formattedPrice": "₦850,000.00",
  "description": "Work laptop",
  "inStock": true,
  "createdAt": "...",
  "updatedAt": "..."
}
```

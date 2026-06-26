# CodeVector Product Browser

Small full-stack project for browsing 200,000 products with fast pagination.

## What I Built

I built a Node.js backend with MongoDB and a small React frontend.

The backend lets users:

- view products newest first
- filter products by category
- paginate through a large product list
- seed 200,000 products into MongoDB

The frontend is a simple dark-themed table to browse the products.

## Tech Stack

Backend:

- Node.js
- Express.js
- MongoDB
- Mongoose
- Nodemon

Frontend:

- React
- Vite
- Tailwind CSS

## Folder Structure

```text
back/
  server.js              base server setup
  seedProducts.js        seed script for 200,000 products
  src/
    db.js                MongoDB connection
    routes/              API routes
    controllers/         request logic
    schemas/             Mongoose schemas

front/
  src/
    main.jsx             React app
    styles.css           Tailwind styles
```

## Backend Setup

```bash
cd back
npm install
copy .env.example .env
```

Add your MongoDB URI in `back/.env`:

```env
PORT=5000
MONGODB_URI=your-mongodb-uri
```

Seed the database:

```bash
npm run seed
```

Run the backend:

```bash
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

## Frontend Setup

```bash
cd front
npm install
copy .env.example .env
```

Frontend env:

```env
VITE_API_URL=http://localhost:5000
```

Run the frontend:

```bash
npm run dev
```

## API Endpoints

Get products:

```http
GET /products?limit=20
```

Filter by category:

```http
GET /products?category=books&limit=20
```

Next page:

```http
GET /products?cursor=NEXT_CURSOR
```

Get categories:

```http
GET /products/categories
```

## Pagination Approach

I used cursor pagination instead of offset pagination.

Offset pagination uses `skip`, which becomes slower when the page number gets large.
With 200,000 products, skipping many records is not a good approach.

This project sorts products by:

```js
created_at: -1
_id: -1
```

The cursor stores:

- the first request snapshot time
- the last product's `created_at`
- the last product's `_id`

This lets the backend continue from the last product without using `skip`.

The snapshot time also keeps pagination stable. If new products are added while the
user is browsing, those new products do not move the current pages and cause duplicate
or missed products.

## Database Seeding

The seed script creates 200,000 products using `bulkWrite` in batches.

I used batches because inserting one product at a time in a loop would be slow.

Each product has:

- `product_id`
- `name`
- `category`
- `price`
- `created_at`
- `updated_at`

## Indexes

The product schema has indexes for the main queries:

```js
{ created_at: -1, _id: -1 }
{ category: 1, created_at: -1, _id: -1 }
```

These help MongoDB quickly return newest products and category-filtered products.

## What I Would Improve With More Time

- Add tests for pagination edge cases
- Add better API validation
- Add deployment configuration
- Add live product updates using polling or WebSockets
- Add loading skeletons and better empty states in the frontend

## How I Used AI

I used AI to help:

- understand the assignment requirements
- choose a simple backend structure
- write the initial backend and frontend code faster
- check the explanation for cursor pagination

I kept the implementation small so I can explain it clearly. The main logic I focused
on understanding was cursor pagination, MongoDB indexes, and batched seeding.

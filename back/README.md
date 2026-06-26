# CodeVector Products Backend

Small Node.js + MongoDB backend for browsing 200,000 products.

## Folder Structure

```text
server.js                 base server setup
seedProducts.js           database seeding script
src/db.js                 MongoDB connection
src/routes/               API routes
src/controllers/          request handling logic
src/schemas/              MongoDB schemas
```

## Setup

```bash
npm install
cp .env.example .env
```

Paste your MongoDB URI in `.env`:

```env
MONGODB_URI=your-uri-here
```

## Seed Data

```bash
npm run seed
```

This creates 200,000 products using `bulkWrite` in batches of 5,000. Each product has:

- `product_id`
- `name`
- `category`
- `price`
- `created_at`
- `updated_at`

## Run Server

```bash
npm start
```

## API

Get newest products:

```http
GET /products?limit=20
```

Filter by category:

```http
GET /products?category=books&limit=20
```

Next page:

```http
GET /products?cursor=PASTE_NEXT_CURSOR_HERE
```

Get categories:

```http
GET /products/categories
```

## Why Cursor Pagination?

Offset pagination gets slower on large data because MongoDB has to skip many rows.

This backend uses cursor pagination with `created_at` and `_id`, sorted newest first.
The first request also creates a snapshot time. Later pages only read products created
before that snapshot, so newly inserted products do not move the pages while the user
is browsing.

Indexes used:

- `{ created_at: -1, _id: -1 }`
- `{ category: 1, created_at: -1, _id: -1 }`

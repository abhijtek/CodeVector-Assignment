import "dotenv/config";

import connectDB from "./src/db.js";
import Product from "./src/schemas/Product.js";

const TOTAL_PRODUCTS = 200000;
const BATCH_SIZE = 5000;
const categories = ["electronics", "books", "clothing", "home", "sports"];

function buildProduct(index) {
  const createdAt = new Date(Date.now() - index * 1000);
  const category = categories[index % categories.length];

  return {
    product_id: `prod-${index + 1}`,
    name: `Product ${index + 1}`,
    category,
    price: Number((10 + (index % 500) + 0.99).toFixed(2)),
    created_at: createdAt,
    updated_at: createdAt,
  };
}

async function seedProducts() {
  await connectDB();

  console.log(`Seeding ${TOTAL_PRODUCTS} products...`);

  for (let start = 0; start < TOTAL_PRODUCTS; start += BATCH_SIZE) {
    const operations = [];
    const end = Math.min(start + BATCH_SIZE, TOTAL_PRODUCTS);

    for (let index = start; index < end; index += 1) {
      const product = buildProduct(index);

      operations.push({
        updateOne: {
          filter: { product_id: product.product_id },
          update: { $set: product },
          upsert: true,
        },
      });
    }

    await Product.bulkWrite(operations, { ordered: false });
    console.log(`Seeded ${end}/${TOTAL_PRODUCTS}`);
  }

  console.log("Products seeded successfully");
  process.exit(0);
}

seedProducts().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});

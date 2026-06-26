import Product from "../schemas/Product.js";

function encodeCursor(cursor) {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

function decodeCursor(cursor) {
  return JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
}

export async function getProducts(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const category = req.query.category;

    let snapshot = new Date();
    let lastCreatedAt = null;
    let lastId = null;

    if (req.query.cursor) {
      const decoded = decodeCursor(req.query.cursor);
      snapshot = new Date(decoded.snapshot);
      lastCreatedAt = new Date(decoded.created_at);
      lastId = decoded.id;
    }

    const query = {
      $and: [{ created_at: { $lte: snapshot } }],
    };

    if (category) {
      query.$and.push({ category });
    }

    if (lastCreatedAt && lastId) {
      query.$and.push({
        $or: [
          { created_at: { $lt: lastCreatedAt } },
          { created_at: lastCreatedAt, _id: { $lt: lastId } },
        ],
      });
    }

    const products = await Product.find(query)
      .sort({ created_at: -1, _id: -1 })
      .limit(limit + 1)
      .lean();

    const pageProducts = products.slice(0, limit);
    const lastProduct = pageProducts[pageProducts.length - 1];
    const hasNextPage = products.length > limit;

    const nextCursor =
      hasNextPage && lastProduct
        ? encodeCursor({
            snapshot: snapshot.toISOString(),
            created_at: lastProduct.created_at.toISOString(),
            id: lastProduct._id.toString(),
          })
        : null;

    res.json({
      products: pageProducts,
      nextCursor,
      hasNextPage,
    });
  } catch (error) {
    res.status(400).json({ message: "Invalid request", error: error.message });
  }
}

export async function getCategories(req, res) {
  const categories = await Product.distinct("category");
  res.json({ categories });
}

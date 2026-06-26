import React from "react";
import ReactDOM from "react-dom/client";
import { ChevronRight, Database, RefreshCw, Search } from "lucide-react";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [products, setProducts] = React.useState([]);
  const [categories, setCategories] = React.useState([]);
  const [category, setCategory] = React.useState("");
  const [limit, setLimit] = React.useState(20);
  const [cursor, setCursor] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  async function loadProducts(nextCursor = null) {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ limit });

      if (category) params.set("category", category);
      if (nextCursor) params.set("cursor", nextCursor);

      const response = await fetch(`${API_URL}/products?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load products");
      }

      setProducts(data.products || []);
      setCursor(data.nextCursor || null);
    } catch (err) {
      setError(err.message);
      setProducts([]);
      setCursor(null);
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const response = await fetch(`${API_URL}/products/categories`);
      const data = await response.json();
      setCategories(data.categories || []);
    } catch {
      setCategories([]);
    }
  }

  React.useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  React.useEffect(() => {
    loadProducts();
  }, [category, limit]);

  return (
    <main className="min-h-screen bg-[#080b12] text-slate-100">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-5 flex flex-col gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-cyan-300">
              <Database size={16} />
              <span>MongoDB product browser</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-normal text-white sm:text-3xl">
              Products
            </h1>
          </div>

          <div className="grid gap-3 sm:grid-cols-[180px_130px_auto]">
            <label className="control">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="control">
              <span>Limit</span>
              <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </label>

            <button className="icon-button" onClick={() => loadProducts()} disabled={loading}>
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </header>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Search size={16} />
            <span>Newest first with cursor pagination</span>
          </div>
          <p className="text-sm text-slate-500">
            API: <span className="text-slate-300">{API_URL}</span>
          </p>
        </div>

        {error && (
          <div className="mb-4 border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="overflow-hidden border border-slate-800 bg-slate-950">
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase text-slate-400">
                <tr>
                  <th className="table-head">Product ID</th>
                  <th className="table-head">Name</th>
                  <th className="table-head">Category</th>
                  <th className="table-head">Price</th>
                  <th className="table-head">Created</th>
                  <th className="table-head">Updated</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="table-cell text-slate-400" colSpan="6">
                      Loading products...
                    </td>
                  </tr>
                ) : products.length ? (
                  products.map((product) => (
                    <tr key={product._id} className="border-t border-slate-800 hover:bg-slate-900/70">
                      <td className="table-cell font-mono text-cyan-300">{product.product_id}</td>
                      <td className="table-cell font-medium text-white">{product.name}</td>
                      <td className="table-cell">
                        <span className="inline-flex border border-slate-700 px-2 py-1 text-xs text-slate-300">
                          {product.category}
                        </span>
                      </td>
                      <td className="table-cell">${Number(product.price).toFixed(2)}</td>
                      <td className="table-cell text-slate-400">{formatDate(product.created_at)}</td>
                      <td className="table-cell text-slate-400">{formatDate(product.updated_at)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="table-cell text-slate-400" colSpan="6">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="mt-4 flex items-center justify-between gap-3">
          <span className="text-sm text-slate-500">
            Showing {products.length} products
          </span>
          <button className="icon-button" onClick={() => loadProducts(cursor)} disabled={!cursor || loading}>
            Next Page
            <ChevronRight size={17} />
          </button>
        </footer>
      </section>
    </main>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleString();
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

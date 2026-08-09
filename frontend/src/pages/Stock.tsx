import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Boxes,
  Package,
  AlertTriangle,
  Search,
} from "lucide-react";

import api from "../services/api";

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStock: number;
  warehouse: string;
}

interface StockMovement {
  id: number;
  productId: number;
  quantity: number;
  type: "IN" | "OUT";
  reason: string;
  createdBy: string;
  createdAt: string;
  product: Product;
}

export default function Stock() {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadStock = async () => {
    try {
      const [productsResponse, movementsResponse] =
        await Promise.all([
          api.get("/products"),
          api.get("/products/stock/logs"),
        ]);

      setProducts(productsResponse.data);
      setMovements(movementsResponse.data);
    } catch (error) {
      console.error("Failed to load stock", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStock();
  }, []);

  const lowStock = products.filter(
    (product) =>
      product.currentStock > 0 &&
      product.currentStock <= product.minStock
  );

  const outOfStock = products.filter(
    (product) => product.currentStock === 0
  );

  const totalUnits = products.reduce(
    (total, product) => total + product.currentStock,
    0
  );

  const filteredProducts = products.filter((product) => {
    const value = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(value) ||
      product.sku.toLowerCase().includes(value) ||
      product.warehouse.toLowerCase().includes(value)
    );
  });

  if (loading) {
    return (
      <div className="w-full min-w-0">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <div>
        <h1 className="text-[24px] font-bold sm:text-[28px]">
          Stock Management
        </h1>

        <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
          Monitor inventory levels and stock movements.
        </p>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-6">
        {/* Total Units */}
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[var(--color-primary)]">
              <Boxes size={19} />
            </div>
          </div>

          <p className="mt-5 text-[12px] text-[var(--color-text-muted)]">
            Total Units in Stock
          </p>

          <p className="mt-1 text-[28px] font-bold">
            {totalUnits.toLocaleString("en-IN")}
          </p>
        </div>

        {/* Low Stock */}
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[var(--color-warning)]">
            <AlertTriangle size={19} />
          </div>

          <p className="mt-5 text-[12px] text-[var(--color-text-muted)]">
            Low Stock
          </p>

          <p className="mt-1 text-[28px] font-bold">
            {lowStock.length}
          </p>
        </div>

        {/* Out of Stock */}
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-[var(--color-danger)]">
            <Package size={19} />
          </div>

          <p className="mt-5 text-[12px] text-[var(--color-text-muted)]">
            Out of Stock
          </p>

          <p className="mt-1 text-[28px] font-bold">
            {outOfStock.length}
          </p>
        </div>
      </div>

      {/* Inventory */}
      <div className="mt-8 rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        <div className="border-b border-[var(--color-border)] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[16px] font-bold">
                Current Inventory
              </h2>

              <p className="mt-1 text-[12px] text-[var(--color-text-muted)]">
                Current stock levels by product.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inventory..."
                className="h-10 w-full rounded-lg border border-[var(--color-border)] pl-9 pr-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <Package
              size={32}
              className="mx-auto text-[var(--color-text-muted)]"
            />

            <p className="mt-3 text-[15px] font-semibold">
              No inventory found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Product
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Warehouse
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Current Stock
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Minimum
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const isOut =
                    product.currentStock === 0;

                  const isLow =
                    !isOut &&
                    product.currentStock <= product.minStock;

                  return (
                    <tr
                      key={product.id}
                      className="border-b border-[var(--color-border)] transition-all hover:bg-slate-50 last:border-0"
                    >
                      <td className="px-5 py-4">
                        <p className="text-[13px] font-semibold">
                          {product.name}
                        </p>

                        <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                          {product.sku}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-[12px]">
                        {product.warehouse}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-[13px] font-bold">
                          {product.currentStock}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-[12px] text-[var(--color-text-secondary)]">
                        {product.minStock}
                      </td>

                      <td className="px-5 py-4">
                        {isOut ? (
                          <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--color-danger)]">
                            <span className="h-2 w-2 rounded-full bg-[var(--color-danger)]" />
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--color-warning)]">
                            <span className="h-2 w-2 rounded-full bg-[var(--color-warning)]" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--color-success)]">
                            <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" />
                            Healthy
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Movement History */}
      <div className="mt-8 rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        <div className="border-b border-[var(--color-border)] p-5 sm:p-6">
          <h2 className="text-[16px] font-bold">
            Stock Movement History
          </h2>

          <p className="mt-1 text-[12px] text-[var(--color-text-muted)]">
            Recent inventory changes.
          </p>
        </div>

        {movements.length === 0 ? (
          <div className="py-16 text-center">
            <Boxes
              size={32}
              className="mx-auto text-[var(--color-text-muted)]"
            />

            <p className="mt-3 text-[15px] font-semibold">
              No movements yet
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Product
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Movement
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Reason
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Created By
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Date
                  </th>
                </tr>
              </thead>

              <tbody>
                {movements.map((movement) => (
                  <tr
                    key={movement.id}
                    className="border-b border-[var(--color-border)] transition-all hover:bg-slate-50 last:border-0"
                  >
                    <td className="px-5 py-4">
                      <p className="text-[13px] font-semibold">
                        {movement.product.name}
                      </p>

                      <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                        {movement.product.sku}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          movement.type === "IN"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {movement.type === "IN" ? (
                          <ArrowUp size={13} />
                        ) : (
                          <ArrowDown size={13} />
                        )}

                        {movement.type} {movement.quantity}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[12px]">
                      {movement.reason}
                    </td>

                    <td className="px-5 py-4 text-[12px]">
                      {movement.createdBy}
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[var(--color-text-muted)]">
                      {new Date(
                        movement.createdAt
                      ).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
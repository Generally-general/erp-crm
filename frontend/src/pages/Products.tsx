import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Package,
  X,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { permissions, type Role } from "../utils/permissions";
import Toast from "../components/ui/Toast";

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

const emptyForm = {
  name: "",
  sku: "",
  category: "",
  unitPrice: "",
  currentStock: "",
  minStock: "",
  warehouse: "",
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { role } = useAuth();
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const loadProducts = async () => {
    try {
      const response = await api.get("/products");

      setProducts(response.data);
    } catch (error) {
      console.error(error);
    }
  };


  const loadData = async () => {
    setLoading(true);

    await Promise.all([
      loadProducts(),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const canManageProducts = permissions.canManageProducts(role as Role);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);

    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      unitPrice: String(product.unitPrice),
      currentStock: String(product.currentStock),
      minStock: String(product.minStock),
      warehouse: product.warehouse,
    });

    setError("");
    setModalOpen(true);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const payload = {
        name: form.name,
        sku: form.sku,
        category: form.category,
        unitPrice: Number(form.unitPrice),
        currentStock: Number(form.currentStock),
        minStock: Number(form.minStock),
        warehouse: form.warehouse,
      };

      if (editingProduct) {
        await api.patch(
          `/products/${editingProduct.id}`,
          payload
        );
      } else {
        await api.post("/products", payload);
      }

      setModalOpen(false);

      setToast({
        message: editingProduct
          ? "Product updated successfully."
          : "Product added successfully.",
        type: "success",
      });

      await loadData();
    } catch (err: any) {
      setToast({
        message:
          err.response?.data?.message ||
          "Unable to save product.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const value = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(value) ||
      product.sku.toLowerCase().includes(value) ||
      product.category.toLowerCase().includes(value)
    );
  });

  const isLowStock = (product: Product) =>
    product.currentStock <= product.minStock;

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold sm:text-[28px]">
            Products & Inventory
          </h1>

          <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
            Manage products, stock and movement history.
          </p>
        </div>

        {canManageProducts && (
          <button
            onClick={openAddModal}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-[13px] font-bold text-white hover:bg-blue-700 sm:w-auto"
          >
            <Plus size={17} />
            Add Product
          </button>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product, SKU or category..."
            className="h-11 w-full rounded-lg border border-[var(--color-border)] pl-10 pr-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
          />
        </div>
      </div>
    
      <div className="mt-6 overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="border-dashed py-16 text-center">
            <Package
              size={32}
              className="mx-auto text-[var(--color-text-muted)]"
            />

            <p className="mt-3 text-[15px] font-semibold">
              No products found
            </p>

            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Add your first product to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  {[
                    "Product",
                    "Category",
                    "Price",
                    "Stock",
                    "Warehouse",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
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
                      {product.category}
                    </td>

                    <td className="px-5 py-4 text-[13px] font-semibold">
                      ₹{product.unitPrice.toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isLowStock(product)
                              ? "bg-[var(--color-danger)]"
                              : "bg-[var(--color-success)]"
                          }`}
                        />

                        <span
                          className={`text-[13px] font-semibold ${
                            isLowStock(product)
                              ? "text-[var(--color-danger)]"
                              : ""
                          }`}
                        >
                          {product.currentStock}
                        </span>

                        <span className="text-[11px] text-[var(--color-text-muted)]">
                          / min {product.minStock}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[12px]">
                      {product.warehouse}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end">
              
                        {canManageProducts && (
                          <button
                          onClick={() =>
                            openEditModal(product)
                          }
                          className="rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-blue-50 hover:text-[var(--color-primary)]"
                        >
                          <Pencil size={16} />
                        </button>)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--color-border)] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[16px] font-bold">
                  {editingProduct
                    ? "Edit Product"
                    : "Add Product"}
                </h2>

                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  Enter product and inventory details.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
                {[
                  ["name", "Product Name"],
                  ["sku", "SKU / Code"],
                  ["category", "Category"],
                  ["warehouse", "Warehouse"],
                ].map(([name, label]) => (
                  <div key={name}>
                    <label className="mb-2 block text-[13px] font-semibold">
                      {label}
                    </label>

                    <input
                      name={name}
                      value={form[name as keyof typeof form]}
                      onChange={handleChange}
                      required
                      className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                ))}

                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Unit Price
                  </label>

                  <input
                    name="unitPrice"
                    type="number"
                    min="0"
                    value={form.unitPrice}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Current Stock
                  </label>

                  <input
                    name="currentStock"
                    type="number"
                    min="0"
                    value={form.currentStock}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Minimum Stock
                  </label>

                  <input
                    name="minStock"
                    type="number"
                    min="0"
                    value={form.minStock}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>
              </div>

              {error && (
                <div className="mx-5 mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-[var(--color-danger)] sm:mx-6">
                  {error}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-5 sm:flex-row sm:justify-end sm:p-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 rounded-lg px-4 text-[13px] font-bold text-[var(--color-text-secondary)] hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 rounded-lg bg-[var(--color-primary)] px-5 text-[13px] font-bold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                    ? "Save Changes"
                    : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
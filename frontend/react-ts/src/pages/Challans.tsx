import { useEffect, useState } from "react";
import {
  Plus,
  FileText,
  X,
  Trash2,
  Eye,
  CheckCircle2,
  Package,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { permissions, type Role } from "../utils/permissions";
import Toast from "../components/ui/Toast";

interface Customer {
  id: number;
  name: string;
  businessName: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  unitPrice: number;
  currentStock: number;
}

interface ChallanItem {
  id?: number;
  productId: number;
  productName?: string;
  sku?: string;
  unitPrice?: number;
  quantity: number;
}

interface Challan {
  id: number;
  challanNumber: string;
  status: "DRAFT" | "CONFIRMED" | "CANCELLED";
  totalQuantity: number;
  createdBy: string;
  createdAt: string;
  customer: Customer;
  items: ChallanItem[];
}

export default function Challans() {
  const [challans, setChallans] = useState<Challan[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [selectedChallan, setSelectedChallan] =
    useState<Challan | null>(null);

  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<ChallanItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { role } = useAuth();

  const loadData = async () => {
    try {
      const [
        challansResponse,
        customersResponse,
        productsResponse,
      ] = await Promise.all([
        api.get("/challans"),
        api.get("/customers"),
        api.get("/products"),
      ]);

      setChallans(challansResponse.data);
      setCustomers(customersResponse.data);
      setProducts(productsResponse.data);
    } catch (error) {
      console.error("Failed to load challans", error);
    } finally {
      setLoading(false);
    }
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

  const canCreateChallan = permissions.canCreateChallan(role as Role);

  const canConfirmChallan = permissions.canConfirmChallan(role as Role);

  const openCreateModal = () => {
    setCustomerId("");
    setItems([]);
    setSelectedProduct("");
    setQuantity("1");
    setError("");
    setModalOpen(true);
  };

  const addItem = () => {
    if (!selectedProduct) {
      setError("Select a product first.");
      return;
    }

    const product = products.find(
      (item) => item.id === Number(selectedProduct)
    );

    if (!product) return;

    const qty = Number(quantity);

    if (qty <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }

    const existingItem = items.find(
      (item) => item.productId === product.id
    );

    if (existingItem) {
      setItems(
        items.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + qty,
              }
            : item
        )
      );
    } else {
      setItems([
        ...items,
        {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          unitPrice: product.unitPrice,
          quantity: qty,
        },
      ]);
    }

    setSelectedProduct("");
    setQuantity("1");
    setError("");
  };

  const removeItem = (productId: number) => {
    setItems(
      items.filter((item) => item.productId !== productId)
    );
  };

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const createChallan = async () => {
    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (items.length === 0) {
      setError("Add at least one product.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api.post("/challans", {
        customerId: Number(customerId),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      setModalOpen(false);

      setToast({
        message: "Challan created successfully.",
        type: "success",
      });

      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to create challan."
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmChallan = async (challan: Challan) => {
    if (
      !window.confirm(
        `Confirm ${challan.challanNumber}? Stock will be reduced.`
      )
    ) {
      return;
    }

    try {
      await api.patch(
        `/challans/${challan.id}/confirm`
      );

      await loadData();

      setDetailsOpen(false);
      setToast({
        message: "Challan confirmed and stock updated.",
        type: "success",
      });
    } catch (err: any) {
      setToast({
        message:
          err.response?.data?.message ||
          "Unable to confirm challan.",
        type: "error",
      });
    }
  };

  const statusStyle = (status: Challan["status"]) => {
    if (status === "CONFIRMED") {
      return "bg-green-50 text-green-700";
    }

    if (status === "DRAFT") {
      return "bg-orange-50 text-orange-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold sm:text-[28px]">
            Sales Challans
          </h1>

          <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
            Create and manage sales challans.
          </p>
        </div>

        {canCreateChallan && (
          <button
            onClick={openCreateModal}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-[13px] font-bold text-white hover:bg-blue-700 sm:w-auto"
          >
            <Plus size={17} />
            Create Challan
          </button>
        )}
      </div>

      {/* Table */}
      <div className="mt-8 overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : challans.length === 0 ? (
          <div className="py-16 text-center">
            <FileText
              size={32}
              className="mx-auto text-[var(--color-text-muted)]"
            />

            <p className="mt-3 text-[15px] font-semibold">
              No challans yet
            </p>

            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Create your first sales challan.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Challan
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Customer
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Quantity
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Status
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Date
                  </th>

                  <th className="px-5 py-3 text-right text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {challans.map((challan) => (
                  <tr
                    key={challan.id}
                    className="border-b border-[var(--color-border)] transition-all hover:bg-slate-50 last:border-0"
                  >
                    <td className="px-5 py-4">
                      <p className="text-[13px] font-semibold">
                        {challan.challanNumber}
                      </p>

                      <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                        By {challan.createdBy}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-[13px] font-medium">
                        {challan.customer.businessName}
                      </p>

                      <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                        {challan.customer.name}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[13px] font-semibold">
                      {challan.totalQuantity}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle(
                          challan.status
                        )}`}
                      >
                        {challan.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[var(--color-text-muted)]">
                      {new Date(
                        challan.createdAt
                      ).toLocaleDateString("en-GB")}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => {
                            setSelectedChallan(challan);
                            setDetailsOpen(true);
                          }}
                          className="rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-blue-50 hover:text-[var(--color-primary)]"
                        >
                          <Eye size={16} />
                        </button>

                        {canConfirmChallan && challan.status === "DRAFT" && (
                          <button
                            onClick={() =>
                              confirmChallan(challan)
                            }
                            className="rounded-lg p-2 text-[var(--color-success)] hover:bg-green-50"
                            title="Confirm challan"
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[var(--color-border)] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[16px] font-bold">
                  Create Sales Challan
                </h2>

                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  Select customer and products.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {/* Customer */}
              <div>
                <label className="mb-2 block text-[13px] font-semibold">
                  Customer
                </label>

                <select
                  value={customerId}
                  onChange={(e) =>
                    setCustomerId(e.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                >
                  <option value="">
                    Select customer
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.businessName} —{" "}
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Add product */}
              <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-slate-50 p-4">
                <p className="mb-4 text-[13px] font-semibold">
                  Add Products
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_120px_auto]">
                  <select
                    value={selectedProduct}
                    onChange={(e) =>
                      setSelectedProduct(e.target.value)
                    }
                    className="h-11 rounded-lg border border-[var(--color-border)] bg-white px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  >
                    <option value="">
                      Select product
                    </option>

                    {products.map((product) => (
                      <option
                        key={product.id}
                        value={product.id}
                      >
                        {product.name} — Stock:{" "}
                        {product.currentStock}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(e.target.value)
                    }
                    className="h-11 rounded-lg border border-[var(--color-border)] bg-white px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />

                  <button
                    type="button"
                    onClick={addItem}
                    className="h-11 rounded-lg bg-[var(--color-primary)] px-4 text-[13px] font-bold text-white hover:bg-blue-700"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Items */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[13px] font-semibold">
                    Selected Products
                  </h3>

                  <span className="text-[12px] text-[var(--color-text-muted)]">
                    Total: {totalQuantity}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--color-border)] py-10 text-center">
                    <PackageIcon />

                    <p className="mt-2 text-[13px] font-semibold">
                      No products added
                    </p>

                    <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                      Select a product above.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
                    <table className="w-full min-w-[500px]">
                      <thead>
                        <tr className="border-b border-[var(--color-border)] bg-slate-50">
                          <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                            Product
                          </th>

                          <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                            Price
                          </th>

                          <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                            Quantity
                          </th>

                          <th className="px-4 py-3" />
                        </tr>
                      </thead>

                      <tbody>
                        {items.map((item) => (
                          <tr
                            key={item.productId}
                            className="border-b border-[var(--color-border)] last:border-0"
                          >
                            <td className="px-4 py-3">
                              <p className="text-[12px] font-semibold">
                                {item.productName}
                              </p>

                              <p className="text-[11px] text-[var(--color-text-muted)]">
                                {item.sku}
                              </p>
                            </td>

                            <td className="px-4 py-3 text-[12px]">
                              ₹
                              {item.unitPrice?.toLocaleString(
                                "en-IN"
                              )}
                            </td>

                            <td className="px-4 py-3 text-[12px] font-semibold">
                              {item.quantity}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() =>
                                  removeItem(
                                    item.productId
                                  )
                                }
                                className="rounded-lg p-2 text-[var(--color-danger)] hover:bg-red-50"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-[var(--color-danger)]">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setModalOpen(false)}
                  className="h-11 rounded-lg px-4 text-[13px] font-bold text-[var(--color-text-secondary)] hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={createChallan}
                  disabled={saving}
                  className="h-11 rounded-lg bg-[var(--color-primary)] px-5 text-[13px] font-bold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  Save Draft
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {detailsOpen && selectedChallan && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--color-border)] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[16px] font-bold">
                  {selectedChallan.challanNumber}
                </h2>

                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  {selectedChallan.customer.businessName}
                </p>
              </div>

              <button
                onClick={() => setDetailsOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-5">
                <Info
                  label="Customer"
                  value={
                    selectedChallan.customer.businessName
                  }
                />

                <Info
                  label="Status"
                  value={selectedChallan.status}
                />

                <Info
                  label="Created By"
                  value={selectedChallan.createdBy}
                />

                <Info
                  label="Total Quantity"
                  value={String(
                    selectedChallan.totalQuantity
                  )}
                />
              </div>

              <div className="mt-6">
                <h3 className="mb-3 text-[13px] font-semibold">
                  Products
                </h3>

                <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
                  <table className="w-full min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[var(--color-border)]">
                        <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                          Product
                        </th>

                        <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                          SKU
                        </th>

                        <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                          Quantity
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedChallan.items.map(
                        (item) => (
                          <tr
                            key={
                              item.id ||
                              item.productId
                            }
                            className="border-b border-[var(--color-border)] last:border-0"
                          >
                            <td className="px-4 py-3 text-[12px] font-semibold">
                              {item.productName}
                            </td>

                            <td className="px-4 py-3 text-[11px] text-[var(--color-text-muted)]">
                              {item.sku}
                            </td>

                            <td className="px-4 py-3 text-[12px] font-semibold">
                              {item.quantity}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {canConfirmChallan && 
                selectedChallan.status === "DRAFT" && (
                <button
                  onClick={() =>
                    confirmChallan(selectedChallan)
                  }
                  className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-[13px] font-bold text-white hover:bg-blue-700"
                >
                  <CheckCircle2 size={16} />
                  Confirm Challan & Reduce Stock
                </button>
              )}
            </div>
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

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
        {label}
      </p>

      <p className="mt-1 text-[13px] font-semibold">
        {value}
      </p>
    </div>
  );
}

function PackageIcon() {
  return (
    <Package
      size={28}
      className="mx-auto text-[var(--color-text-muted)]"
    />
  );
}
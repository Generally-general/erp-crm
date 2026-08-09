import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Eye,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";
import { permissions, type Role } from "../utils/permissions";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/ui/Toast";

interface Customer {
  id: number;
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber?: string;
  customerType: "RETAIL" | "WHOLESALE" | "DISTRIBUTOR";
  address: string;
  status: "LEAD" | "ACTIVE" | "INACTIVE";
  followUpDate?: string;
  notes?: string;
}

const emptyForm = {
  name: "",
  mobile: "",
  email: "",
  businessName: "",
  gstNumber: "",
  customerType: "RETAIL",
  address: "",
  status: "LEAD",
  followUpDate: "",
  notes: "",
};

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { role } = useAuth();

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const loadCustomers = async () => {
    try {
      const response = await api.get("/customers", {
        params: search ? { search } : {},
      });

      setCustomers(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 300);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const canManageCustomers = permissions.canManageCustomers(
    role as Role
  );

  const openAddModal = () => {
    setEditingCustomer(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);

    setForm({
      name: customer.name,
      mobile: customer.mobile,
      email: customer.email,
      businessName: customer.businessName,
      gstNumber: customer.gstNumber || "",
      customerType: customer.customerType,
      address: customer.address,
      status: customer.status,
      followUpDate: customer.followUpDate
        ? customer.followUpDate.slice(0, 10)
        : "",
      notes: customer.notes || "",
    });

    setError("");
    setModalOpen(true);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    const payload = {
      ...form,
      followUpDate: form.followUpDate || undefined,
      gstNumber: form.gstNumber || undefined,
      notes: form.notes || undefined,
    };

    try {
      if (editingCustomer) {
        await api.patch(
          `/customers/${editingCustomer.id}`,
          payload
        );
      } else {
        await api.post("/customers", form);
      }

      setModalOpen(false);

      setToast({
        message: editingCustomer
          ? "Customer updated successfully."
          : "Customer added successfully.",
        type: "success",
      });
      await loadCustomers();
    } catch (err: any) {
      setToast({
        message:
          err.response?.data?.message ||
          "Unable to save customer.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const statusStyle = (status: Customer["status"]) => {
    if (status === "ACTIVE") {
      return "bg-green-50 text-green-700";
    }

    if (status === "LEAD") {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  return (
    <div className="w-full min-w-0">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold sm:text-[28px]">
            Customers
          </h1>

          <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
            Manage customers and CRM follow-ups.
          </p>
        </div>

        {canManageCustomers && (
          <button
          onClick={openAddModal}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-[13px] font-bold text-white transition-all hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={17} />
          Add Customer
        </button>
        )}
      </div>

      {/* Search */}
      <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, business or mobile..."
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white pl-10 pr-3 text-[12px] outline-none transition-all focus:border-[var(--color-primary)]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="border-dashed py-16 text-center">
            <Users
              size={32}
              className="mx-auto text-[var(--color-text-muted)]"
            />

            <p className="mt-3 text-[15px] font-semibold">
              No customers found
            </p>

            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Add a customer to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px]">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Customer
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Contact
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Type
                  </th>

                  <th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-b border-[var(--color-border)] transition-all hover:bg-slate-50 last:border-0"
                  >
                    <td className="px-5 py-4">
                      <p className="text-[13px] font-semibold">
                        {customer.name}
                      </p>

                      <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                        {customer.businessName}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-[12px]">
                        {customer.mobile}
                      </p>

                      <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                        {customer.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[12px]">
                      {customer.customerType}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle(
                          customer.status
                        )}`}
                      >
                        {customer.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/customers/${customer.id}`}
                          className="rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-blue-50 hover:text-[var(--color-primary)]"
                          title="View customer"
                        >
                          <Eye size={16} />
                        </Link>

                        {canManageCustomers && (
                          <button
                          onClick={() =>
                            openEditModal(customer)
                          }
                          className="rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-blue-50 hover:text-[var(--color-primary)]"
                          title="Edit customer"
                        >
                          <Pencil size={16} />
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

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--color-border)] bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[16px] font-bold">
                  {editingCustomer
                    ? "Edit Customer"
                    : "Add Customer"}
                </h2>

                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  Enter customer information below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
                {/* Name */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Customer Name
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {/* Mobile */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Mobile Number
                  </label>

                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Email
                  </label>

                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {/* Business */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Business Name
                  </label>

                  <input
                    name="businessName"
                    value={form.businessName}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {/* GST */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    GST Number
                    <span className="ml-1 text-[11px] font-normal text-[var(--color-text-muted)]">
                      Optional
                    </span>
                  </label>

                  <input
                    name="gstNumber"
                    value={form.gstNumber}
                    onChange={handleChange}
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] uppercase outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {/* Customer Type */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Customer Type
                  </label>

                  <select
                    name="customerType"
                    value={form.customerType}
                    onChange={handleChange}
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  >
                    <option value="RETAIL">Retail</option>
                    <option value="WHOLESALE">Wholesale</option>
                    <option value="DISTRIBUTOR">Distributor</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  >
                    <option value="LEAD">Lead</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                {/* Follow-up */}
                <div>
                  <label className="mb-2 block text-[13px] font-semibold">
                    Follow-up Date
                  </label>

                  <input
                    name="followUpDate"
                    type="date"
                    value={form.followUpDate}
                    onChange={handleChange}
                    className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-[13px] font-semibold">
                    Address
                  </label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    rows={3}
                    className="w-full resize-none rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-[13px] font-semibold">
                    Notes
                  </label>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={3}
                    className="w-full resize-none rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-[12px] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>
              </div>

              {error && (
                <div className="mx-5 mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-[var(--color-danger)] sm:mx-6">
                  {error}
                </div>
              )}

              {/* Footer */}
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
                  className="h-11 rounded-lg bg-[var(--color-primary)] px-5 text-[13px] font-bold text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {saving
                    ? "Saving..."
                    : editingCustomer
                    ? "Save Changes"
                    : "Add Customer"}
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
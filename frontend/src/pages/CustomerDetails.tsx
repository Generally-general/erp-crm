import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Edit3, UserRound } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../services/api";

interface Customer {
  id: number;
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber?: string;
  customerType: string;
  address: string;
  status: string;
  followUpDate?: string;
  notes?: string;
}

export default function CustomerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpNote, setFollowUpNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadCustomer = async () => {
    try {
      const response = await api.get(`/customers/${id}`);
      setCustomer(response.data);

      if (response.data.followUpDate) {
        setFollowUpDate(
          response.data.followUpDate.slice(0, 10)
        );
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load customer."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadCustomer();
  }, [id]);

  const handleFollowUp = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      await api.post(`/customers/${id}/followup`, {
        followUpDate,
        notes: followUpNote,
      });

      setFollowUpNote("");

      await loadCustomer();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to save follow-up."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-white p-10 text-center">
        <p className="text-[15px] font-semibold">
          Customer not found
        </p>

        <button
          onClick={() => navigate("/customers")}
          className="mt-4 text-[13px] font-semibold text-[var(--color-primary)]"
        >
          Back to customers
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      {/* Back */}
      <Link
        to="/customers"
        className="mb-5 inline-flex items-center gap-2 text-[12px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
      >
        <ArrowLeft size={15} />
        Back to Customers
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[var(--color-primary)]">
            <UserRound size={22} />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-[24px] font-bold sm:text-[28px]">
              {customer.name}
            </h1>

            <p className="mt-1 truncate text-[13px] text-[var(--color-text-secondary)]">
              {customer.businessName}
            </p>
          </div>
        </div>

        <Link
          to="/customers"
          className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-[13px] font-bold text-white hover:bg-blue-700"
        >
          <Edit3 size={15} />
          Edit from Customers
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-[var(--color-danger)]">
          {error}
        </div>
      )}

      {/* Details */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-[16px] font-bold">
            Customer Information
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Info label="Mobile Number" value={customer.mobile} />
            <Info label="Email" value={customer.email} />
            <Info label="Business Name" value={customer.businessName} />
            <Info label="GST Number" value={customer.gstNumber || "—"} />
            <Info label="Customer Type" value={customer.customerType} />
            <Info label="Status" value={customer.status} />

            <div className="sm:col-span-2">
              <Info
                label="Address"
                value={customer.address}
              />
            </div>

            <div className="sm:col-span-2">
              <Info
                label="Notes"
                value={customer.notes || "No notes added"}
              />
            </div>
          </div>
        </div>

        {/* Follow-up */}
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[var(--color-primary)]">
              <Calendar size={18} />
            </div>

            <div>
              <h2 className="text-[15px] font-bold">
                Follow-up
              </h2>

              <p className="text-[11px] text-[var(--color-text-muted)]">
                Schedule customer follow-up
              </p>
            </div>
          </div>

          <form
            onSubmit={handleFollowUp}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="mb-2 block text-[13px] font-semibold">
                Follow-up Date
              </label>

              <input
                type="date"
                value={followUpDate}
                onChange={(e) =>
                  setFollowUpDate(e.target.value)
                }
                required
                className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-[12px] outline-none focus:border-[var(--color-primary)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-[13px] font-semibold">
                Follow-up Note
              </label>

              <textarea
                value={followUpNote}
                onChange={(e) =>
                  setFollowUpNote(e.target.value)
                }
                rows={4}
                placeholder="What should be discussed?"
                className="w-full resize-none rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-[12px] outline-none focus:border-[var(--color-primary)]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="h-11 w-full rounded-lg bg-[var(--color-primary)] px-4 text-[13px] font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Saving..." : "Save Follow-up"}
            </button>
          </form>

          {customer.followUpDate && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                Scheduled
              </p>

              <p className="mt-1 text-[13px] font-bold text-blue-900">
                {formatDate(customer.followUpDate)}
              </p>
            </div>
          )}
        </div>
      </div>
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

      <p className="mt-1 break-words text-[13px] font-medium">
        {value}
      </p>
    </div>
  );
}

function formatDate(date: string) {
  const d = new Date(date);

  return d.toLocaleDateString("en-GB");
}
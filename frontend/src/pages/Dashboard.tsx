import { useEffect, useState } from "react";
import {
  Users,
  Package,
  AlertTriangle,
  FileText,
  ArrowUpRight,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import api from "../services/api";

interface Customer {
  id: number;
  name: string;
  businessName: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  currentStock: number;
  minStock: number;
}

interface Challan {
  id: number;
  challanNumber: string;
  status: string;
  totalQuantity: number;
  createdAt: string;
  customer: {
    name: string;
    businessName: string;
  };
}

export default function Dashboard() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);

  const location = useLocation();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [customersRes, productsRes, challansRes] =
          await Promise.all([
            api.get("/customers"),
            api.get("/products"),
            api.get("/challans"),
          ]);

        setCustomers(customersRes.data);
        setProducts(productsRes.data);
        setChallans(challansRes.data);
      } catch (error) {
        console.error("Failed to load dashboard", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [location.pathname]);

  const lowStockProducts = products.filter(
    (product) => product.currentStock <= product.minStock
  );

  const recentChallans = challans.slice(0, 5);

  const stats = [
    {
      label: "Customers",
      value: customers.length,
      icon: Users,
      path: "/customers",
    },
    {
      label: "Products",
      value: products.length,
      icon: Package,
      path: "/products",
    },
    {
      label: "Low Stock",
      value: lowStockProducts.length,
      icon: AlertTriangle,
      path: "/stock",
    },
    {
      label: "Challans",
      value: challans.length,
      icon: FileText,
      path: "/challans",
    },
  ];

  if (loading) {
    return (
      <div>
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-4 w-72 animate-pulse rounded bg-slate-200" />

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {[1, 2, 3, 4].map((item) => (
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
    <div className="w-full min-w-0 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header */}
      <div>
        <h1 className="text-[24px] font-bold sm:text-[28px]">
          Dashboard
        </h1>

        <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
          Overview of your business operations.
        </p>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.label}
              to={stat.path}
              className="rounded-xl border border-[var(--color-border)] bg-white p-6 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[var(--color-primary)]">
                  <Icon size={19} />
                </div>

                <ArrowUpRight
                  size={16}
                  className="text-[var(--color-text-muted)]"
                />
              </div>

              <p className="mt-5 text-[12px] text-[var(--color-text-muted)]">
                {stat.label}
              </p>

              <p className="mt-1 text-[28px] font-bold">
                {stat.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Bottom sections */}
      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        {/* Recent Challans */}
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold">
                Recent Challans
              </h2>

              <p className="mt-1 text-[12px] text-[var(--color-text-muted)]">
                Latest sales challans
              </p>
            </div>

            <Link
              to="/challans"
              className="text-[12px] font-semibold text-[var(--color-primary)]"
            >
              View all
            </Link>
          </div>

          <div className="mt-5">
            {recentChallans.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--color-border)] py-10 text-center">
                <FileText
                  size={28}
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
              <div className="min-w-0">
                {recentChallans.map((challan) => (
                  <div
                    key={challan.id}
                    className="flex min-w-0 items-center justify-between gap-4 border-b border-[var(--color-border)] py-4 last:border-0"
                  >
                    <div>
                      <p className="text-[13px] font-semibold">
                        {challan.challanNumber}
                      </p>

                      <p className="mt-1 truncate text-[11px] text-[var(--color-text-muted)]">
                        {challan.customer.businessName ||
                          challan.customer.name}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          challan.status === "CONFIRMED"
                            ? "bg-green-50 text-green-700"
                            : "bg-orange-50 text-orange-700"
                        }`}
                      >
                        {challan.status}
                      </span>

                      <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                        {challan.totalQuantity} items
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Low Stock */}
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold">
                Low Stock
              </h2>

              <p className="mt-1 text-[12px] text-[var(--color-text-muted)]">
                Products requiring attention
              </p>
            </div>

            <Link
              to="/stock"
              className="text-[12px] font-semibold text-[var(--color-primary)]"
            >
              View stock
            </Link>
          </div>

          <div className="mt-5">
            {lowStockProducts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--color-border)] py-10 text-center">
                <Package
                  size={28}
                  className="mx-auto text-green-600"
                />

                <p className="mt-3 text-[15px] font-semibold">
                  Stock looks good
                </p>

                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  No products are below their minimum level.
                </p>
              </div>
            ) : (
              lowStockProducts.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex min-w-0 items-center justify-between gap-4 border-b border-[var(--color-border)] py-4 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold">
                      {product.name}
                    </p>

                    <p className="mt-1 truncate text-[11px] text-[var(--color-text-muted)]">
                      {product.sku}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[13px] font-bold text-[var(--color-danger)]">
                      {product.currentStock} left
                    </p>

                    <p className="mt-1 text-[11px] text-(--color-text-muted)">
                      Minimum {product.minStock}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
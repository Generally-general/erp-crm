import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileText,
  LogOut,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Products", path: "/products", icon: Package },
  { name: "Stock", path: "/stock", icon: Boxes },
  { name: "Challans", path: "/challans", icon: FileText },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { name, role, logout } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-60 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-[var(--color-border)] px-6">
          <div>
            <h1 className="text-[18px] font-bold">
              Fund<span className="text-[var(--color-primary)]">sRoom</span>
            </h1>

            <p className="text-[11px] text-[var(--color-text-muted)]">
              Operations Portal
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-50 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-blue-50 text-[var(--color-primary)]"
                      : "text-[var(--color-text-secondary)] hover:bg-slate-50"
                  }`
                }
              >
                <Icon size={18} strokeWidth={1.8} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-[var(--color-border)] p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[13px] font-bold text-[var(--color-primary)]">
              {name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold">
                {name || "User"}
              </p>

              <p className="text-[11px] text-[var(--color-text-muted)]">
                {role || "Employee"}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-[var(--color-text-secondary)] transition-all hover:bg-red-50 hover:text-[var(--color-danger)]"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
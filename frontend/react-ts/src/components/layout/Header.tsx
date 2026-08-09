import { Bell, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

interface HeaderProps {
  onMenuClick: () => void;
}

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/customers": "Customers",
  "/products": "Products",
  "/stock": "Stock Management",
  "/challans": "Sales Challans",
};

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const { name } = useAuth();

  const title =
    titles[location.pathname] ||
    (location.pathname.startsWith("/customers/")
      ? "Customer Details"
      : "Operations");

  return (
    <header className="fixed left-0 right-0 top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6 lg:left-60 lg:px-8">
      {/* Left */}
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile menu */}
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition-all hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-bold sm:text-[16px]">
            {title}
          </h2>

          <p className="hidden text-[11px] text-[var(--color-text-muted)] sm:block">
            Manage your business operations
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          className="relative rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-slate-50"
        >
          <Bell size={18} />

          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--color-danger)]" />
        </button>

        <div className="hidden h-6 w-px bg-[var(--color-border)] sm:block" />

        <span className="hidden max-w-32 truncate text-[12px] font-medium text-[var(--color-text-secondary)] sm:block">
          Welcome, {name || "User"}
        </span>
      </div>
    </header>
  );
}
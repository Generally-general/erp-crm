import { CheckCircle2, XCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}

export default function Toast({
  message,
  type,
  onClose,
}: ToastProps) {
  return (
    <div className="fixed bottom-6 right-6 z-[200] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 shadow-lg">
      {type === "success" ? (
        <CheckCircle2
          size={18}
          className="shrink-0 text-[var(--color-success)]"
        />
      ) : (
        <XCircle
          size={18}
          className="shrink-0 text-[var(--color-danger)]"
        />
      )}

      <p className="flex-1 text-[13px] font-medium">
        {message}
      </p>

      <button
        onClick={onClose}
        className="shrink-0 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
      >
        <X size={16} />
      </button>
    </div>
  );
}
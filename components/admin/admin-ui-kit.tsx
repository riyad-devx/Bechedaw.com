import type { ButtonHTMLAttributes, ReactNode } from "react"

type AdminButtonVariant =
  | "approve"
  | "reject"
  | "edit"
  | "danger"
  | "view"
  | "warn"
  | "success"
  | "feature"

const BUTTON_VARIANTS: Record<AdminButtonVariant, string> = {
  approve: "bg-emerald-600 text-white hover:bg-emerald-700",
  reject: "bg-red-600 text-white hover:bg-red-700",
  edit: "bg-blue-600 text-white hover:bg-blue-700",
  danger: "bg-red-600 text-white hover:bg-red-700",
  view: "bg-[#14301F] text-[#F7F3EA] hover:bg-[#1F4630]",
  warn: "bg-amber-500 text-white hover:bg-amber-600",
  success: "bg-emerald-600 text-white hover:bg-emerald-700",
  feature: "bg-[#1F4630] text-[#F7F3EA] hover:bg-[#14301F]",
}

type AdminButtonProps = {
  variant?: AdminButtonVariant
  size?: "sm" | "md"
  loading?: boolean
  className?: string
  children?: ReactNode
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "variant">

export function AdminButton({
  variant = "view",
  size = "sm",
  loading = false,
  className = "",
  children,
  disabled,
  ...rest
}: AdminButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31573F] disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_VARIANTS[variant]} ${size === "sm" ? "" : "px-4 py-2 text-sm"} ${className}`}
      {...rest}
    >
      {loading ? "…" : children}
    </button>
  )
}

type ConfirmDialogProps = {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: "danger" | "default"
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14301F]/15 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#14301F]/10 bg-white p-6 shadow-[0_30px_60px_-30px_rgba(20,48,31,0.6)]">
        <h2 className="text-lg font-semibold text-[#14301F]">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-[#14301F]/70">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#14301F]/20 bg-white px-4 py-2 text-sm font-semibold text-[#14301F] transition hover:bg-white"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
              tone === "danger" ? "bg-red-600 hover:bg-red-700" : "bg-[#1F4630] hover:bg-[#14301F]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-2xl border border-[#14301F]/10 bg-white/60 ${className}`}>
      <div className="h-4 w-1/3 rounded bg-[#14301F]/10 px-4 py-3" />
      <div className="space-y-2 px-4 pb-4">
        <div className="h-3 w-full rounded bg-[#14301F]/10" />
        <div className="h-3 w-5/6 rounded bg-[#14301F]/10" />
      </div>
    </div>
  )
}

export function AdminTableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#14301F]/10 bg-white/60">
      <div className="grid gap-4 border-b border-[#14301F]/10 bg-[#14301F]/5 px-4 py-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }, (_, index) => (
          <div key={index} className="h-3 w-16 rounded bg-[#14301F]/15" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="grid gap-4 border-b border-[#14301F]/10 px-4 py-3 last:border-b-0"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }, (_, column) => (
            <div key={column} className="h-3 rounded bg-[#14301F]/10" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function AdminStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
    active: "bg-emerald-100 text-emerald-800 border-emerald-200",
    rejected: "bg-red-100 text-red-800 border-red-200",
    sold: "bg-blue-100 text-blue-800 border-blue-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
    shipped: "bg-blue-100 text-blue-800 border-blue-200",
    refunded: "bg-red-100 text-red-800 border-red-200",
    paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
    unpaid: "bg-amber-100 text-amber-800 border-amber-200",
    failed: "bg-red-100 text-red-800 border-red-200",
  }
  const style = styles[status] ?? "bg-[#14301F]/5 text-[#14301F] border-[#14301F]/15"
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${style}`}>
      {status}
    </span>
  )
}

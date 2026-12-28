import type { ReactNode } from "react"
import { AlertCircle, CheckCircle2, Info } from "lucide-react"

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-[#14301F]/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-[#55705A] uppercase">
          Bechedaw administration
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#14301F]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#14301F]/70">
          {description}
        </p>
      </div>
      {action}
    </header>
  )
}

export function AdminNotice({
  children,
  tone = "info",
}: {
  children: ReactNode
  tone?: "info" | "success" | "error"
}) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : Info
  const colors = {
    info: "border-[#31573F]/15 bg-[#31573F]/5 text-[#14301F]",
    success: "border-emerald-700/20 bg-emerald-50 text-emerald-900",
    error: "border-red-700/20 bg-red-50 text-red-900",
  }

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${colors[tone]}`}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  )
}

export function AdminMetric({
  label,
  value,
  detail,
}: {
  label: string
  value: string | number
  detail?: string
}) {
  return (
    <section className="min-w-0 border-l-2 border-[#55705A]/35 py-1 pl-4">
      <p className="text-sm text-[#14301F]/65">{label}</p>
      <p className="mt-1 break-words text-2xl font-semibold tracking-tight text-[#14301F]">
        {value}
      </p>
      {detail ? <p className="mt-1 text-xs text-[#14301F]/55">{detail}</p> : null}
    </section>
  )
}

export function AdminEmptyState({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#14301F]/20 bg-white/45 px-6 py-12 text-center">
      <p className="font-medium text-[#14301F]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#14301F]/65">
        {description}
      </p>
    </div>
  )
}

export function formatAdminMoney(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}

export function formatAdminDate(value: string | Date | null | undefined) {
  if (!value) return "Not recorded"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Not recorded"
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

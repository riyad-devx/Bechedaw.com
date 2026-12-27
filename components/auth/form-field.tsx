import type { ReactNode } from "react"
import { AlertCircle } from "lucide-react"

import { cn } from "@/lib/utils"

export function authFieldClass(hasError?: boolean, className?: string) {
  return cn(
    "h-12 w-full rounded-xl border bg-[#FBF8F1] px-4 text-[15px] text-[#14301F] shadow-[inset_0_1px_2px_rgba(20,48,31,0.04)] transition-colors duration-200 outline-none placeholder:text-[#14301F]/40 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
    hasError
      ? "border-[#8A2F1F]/65 focus:border-[#8A2F1F] focus:ring-[#8A2F1F]/15"
      : "border-[#14301F]/15 focus:border-[#31573F]/55 focus:ring-[#31573F]/15",
    className
  )
}

type FormFieldProps = {
  id: string
  label: string
  error?: string | null
  hint?: string
  optional?: boolean
  children: ReactNode
  className?: string
}

export function FormField({
  id,
  label,
  error,
  hint,
  optional = false,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <label
        htmlFor={id}
        className="flex items-baseline gap-1.5 text-sm font-semibold text-[#14301F]"
      >
        {label}
        {optional ? (
          <span className="text-xs font-normal text-[#14301F]/55">
            (optional)
          </span>
        ) : null}
      </label>

      {children}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-start gap-1.5 text-[13px] leading-5 font-medium text-[#8A2F1F]"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] leading-5 text-[#14301F]/60">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

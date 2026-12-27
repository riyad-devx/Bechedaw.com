"use client"

import { AlertCircle, Check, ShoppingBag, Store } from "lucide-react"

import type { SignupRole } from "@/lib/register-validation"
import { cn } from "@/lib/utils"

type RoleOption = {
  value: SignupRole
  label: string
  description: string
  icon: typeof ShoppingBag
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: "user",
    label: "Buy items",
    description:
      "Shop moderated listings from verified sellers. Your buyer account is active right away.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    label: "Sell items",
    description:
      "List pre-owned items after an Admin approves your seller application.",
    icon: Store,
  },
]

type RoleSelectorProps = {
  id: string
  value: SignupRole | null
  onChange: (role: SignupRole) => void
  error?: string | null
  disabled?: boolean
}

export function RoleSelector({
  id,
  value,
  onChange,
  error,
  disabled = false,
}: RoleSelectorProps) {
  const errorId = `${id}-error`

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      disabled={disabled}
      className="min-w-0"
    >
      <legend className="text-sm font-semibold text-[#14301F]">
        How do you want to use Bechedaw.com?
      </legend>

      <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
        {ROLE_OPTIONS.map((option) => {
          const active = value === option.value
          const Icon = option.icon

          return (
            <label
              key={option.value}
              className={cn(
                "relative flex cursor-pointer flex-col gap-2 rounded-2xl border p-4 transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#31573F]/35 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#FBF8F1]",
                active
                  ? "border-[#31573F] bg-[#EDF3E4] shadow-[0_14px_30px_-24px_rgba(20,48,31,0.8)]"
                  : "border-[#14301F]/12 bg-[#FBF8F1] hover:border-[#31573F]/40 hover:bg-[#F7F3EA]",
                disabled && "cursor-not-allowed opacity-60"
              )}
            >
              <input
                type="radio"
                name="signupRole"
                value={option.value}
                checked={active}
                onChange={() => onChange(option.value)}
                disabled={disabled}
                className="sr-only"
              />

              <span className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "grid size-10 place-items-center rounded-xl transition-colors",
                    active
                      ? "bg-[#14301F] text-[#F7F3EA]"
                      : "bg-[#14301F]/6 text-[#31573F]"
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                </span>
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full border transition-colors",
                    active
                      ? "border-[#14301F] bg-[#14301F] text-[#F7F3EA]"
                      : "border-[#14301F]/20 bg-transparent"
                  )}
                >
                  {active ? (
                    <Check aria-hidden className="size-3" strokeWidth={3} />
                  ) : null}
                </span>
              </span>

              <span className="text-sm font-semibold text-[#14301F]">
                {option.label}
              </span>
              <span className="text-[13px] leading-5 text-[#14301F]/65">
                {option.description}
              </span>
            </label>
          )
        })}
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-[13px] leading-5 font-medium text-[#8A2F1F]"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  )
}

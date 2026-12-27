"use client"

import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import { FormField, authFieldClass } from "@/components/auth/form-field"
import { cn } from "@/lib/utils"

type PasswordInputProps = {
  id: string
  label?: string
  value: string
  onChange: (value: string) => void
  error?: string | null
  hint?: string
  name?: string
  placeholder?: string
  autoComplete?: string
  disabled?: boolean
  onBlur?: () => void
}

export function PasswordInput({
  id,
  label = "Password",
  value,
  onChange,
  error,
  hint,
  name = "password",
  placeholder,
  autoComplete = "current-password",
  disabled = false,
  onBlur,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          maxLength={128}
          className={cn(authFieldClass(Boolean(error)), "pr-12")}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={disabled}
          className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[#14301F]/60 transition-colors hover:bg-[#14301F]/6 hover:text-[#14301F] focus-visible:ring-2 focus-visible:ring-[#31573F]/35 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          {visible ? (
            <EyeOff aria-hidden className="size-4.5" />
          ) : (
            <Eye aria-hidden className="size-4.5" />
          )}
        </button>
      </div>
    </FormField>
  )
}

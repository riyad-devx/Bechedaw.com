"use client"

import { useId, useState } from "react"
import type { FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, Loader2 } from "lucide-react"

import { FormField, authFieldClass } from "@/components/auth/form-field"
import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { validateRegistrationEmail } from "@/lib/register-validation"

type FieldErrors = Partial<Record<"email" | "password", string>>

export function LoginForm() {
  const idPrefix = useId()
  const emailId = `${idPrefix}-email`
  const passwordId = `${idPrefix}-password`
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const validateEmailField = () => {
    const error = validateRegistrationEmail(email)
    setFieldErrors((current) => {
      const next = { ...current }
      if (error) next.email = error
      else delete next.email
      return next
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors: FieldErrors = {}
    const emailError = validateRegistrationEmail(email)
    if (emailError) nextErrors.email = emailError

    if (!password) {
      nextErrors.password = "Please enter your password."
    }

    setFieldErrors(nextErrors)
    setFormError(null)

    if (Object.keys(nextErrors).length > 0) return

    try {
      setIsSubmitting(true)
      const { error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      })

      if (error) {
        const code = (error.code ?? "").toUpperCase()
        const message = error.message?.trim() ?? ""

        if (
          code.includes("INVALID_EMAIL_OR_PASSWORD") ||
          code.includes("INVALID_PASSWORD") ||
          error.status === 401 ||
          error.status === 403
        ) {
          setFormError(
            "Incorrect email or password. Please check your details and try again."
          )
        } else if (code.includes("TOO_MANY_REQUESTS") || error.status === 429) {
          setFormError(
            "Too many login attempts. Please wait a moment and try again."
          )
        } else {
          setFormError(
            message && message.length <= 180
              ? message
              : "We couldn't log you in. Please try again."
          )
        }

        setIsSubmitting(false)
        return
      }

      router.push("/")
      router.refresh()
    } catch {
      setFormError("Something went wrong. Please try again.")
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#31573F] uppercase">
          Welcome back
        </p>
        <h2 className="mt-2 [font-family:var(--font-display)] text-3xl leading-tight text-[#14301F] sm:text-4xl">
          Log in to your account
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#14301F]/65">
          Continue buying and selling pre-owned goods in your community.
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[#8A2F1F]/25 bg-[#FBEDE8] px-4 py-3 text-[13px] leading-5 font-medium text-[#7E2A1C]"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5"
        aria-label="Log in to your account"
      >
        <FormField id={emailId} label="Email address" error={fieldErrors.email}>
          <input
            id={emailId}
            name="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              clearFieldError("email")
              setFormError(null)
            }}
            onBlur={validateEmailField}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            maxLength={254}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? `${emailId}-error` : undefined
            }
            className={authFieldClass(Boolean(fieldErrors.email))}
          />
        </FormField>

        <PasswordInput
          id={passwordId}
          label="Password"
          value={password}
          onChange={(value) => {
            setPassword(value)
            clearFieldError("password")
            setFormError(null)
          }}
          error={fieldErrors.password}
          name="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={isSubmitting}
        />

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-xl bg-[#14301F] px-5 text-sm font-semibold text-[#F7F3EA] shadow-[0_18px_34px_-20px_rgba(20,48,31,0.9)] transition-all hover:-translate-y-0.5 hover:bg-[#1F4630] focus-visible:ring-[#31573F]/40 motion-reduce:hover:translate-y-0"
        >
          {isSubmitting ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : null}
          {isSubmitting ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#14301F]/65">
        New to Bechedaw.com?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#31573F] underline decoration-[#31573F]/35 underline-offset-4 transition-colors hover:text-[#14301F] hover:decoration-[#14301F] focus-visible:rounded focus-visible:ring-2 focus-visible:ring-[#31573F]/35 focus-visible:outline-none"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}

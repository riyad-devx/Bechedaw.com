"use client"

import { useId, useState } from "react"
import type { FormEvent } from "react"
import { AlertCircle, ArrowRight, Info, Mail } from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

type FormStatus = "idle" | "invalid" | "not-connected"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function NewsletterForm() {
  const { addToast } = useToast()
  const inputId = useId()
  const errorId = `${inputId}-error`
  const statusId = `${inputId}-status`
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<FormStatus>("idle")

  const validationMessage = email.trim()
    ? "Please enter a valid email address."
    : "Please enter your email address."
  const isInvalid = status === "invalid"
  const describedBy = isInvalid
    ? errorId
    : status === "not-connected"
      ? statusId
      : undefined

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedEmail = email.trim()

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus("invalid")
      addToast({
        title: "Invalid email",
        description: validationMessage,
        type: "error",
      })
      return
    }

    // UI only for now: show a neutral notice instead of a fake success state.
    setStatus("not-connected")
    addToast({
      title: "Newsletter not connected yet",
      description:
        "Newsletter subscriptions aren't available yet. Please check back later.",
      type: "info",
    })
  }

  const handleChange = (value: string) => {
    setEmail(value)
    if (status !== "idle") setStatus("idle")
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Newsletter subscription"
      className="w-full"
    >
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Mail
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-[#31573F]"
          />
          <input
            id={inputId}
            name="email"
            type="email"
            value={email}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="Enter your email address"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            maxLength={254}
            aria-invalid={isInvalid}
            aria-describedby={describedBy}
            className={cn(
              "h-12 w-full rounded-full border bg-white pr-4 pl-11 text-base text-[#14301F] shadow-[inset_0_1px_2px_rgba(20,48,31,0.05)] transition-colors duration-200 outline-none placeholder:text-[#14301F]/50 sm:text-[15px]",
              isInvalid
                ? "border-[#8A2F1F]/65 focus:border-[#8A2F1F] focus:ring-2 focus:ring-[#8A2F1F]/15"
                : "border-[#14301F]/12 focus:border-[#31573F]/50 focus:ring-2 focus:ring-[#31573F]/15"
            )}
          />
        </div>

        <button
          type="submit"
          className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#14301F] px-6 text-sm font-semibold text-[#F7F3EA] shadow-[0_18px_34px_-20px_rgba(20,48,31,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F4630] focus-visible:ring-2 focus-visible:ring-[#31573F]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-none active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          Subscribe
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          />
        </button>
      </div>

      <div
        className="mt-2.5 min-h-5 px-1 text-[13px] leading-5"
        aria-live="polite"
      >
        {isInvalid ? (
          <p
            id={errorId}
            className="flex items-start gap-1.5 font-medium text-[#7E2A1C] sm:items-center"
          >
            <AlertCircle
              aria-hidden
              className="mt-0.5 size-4 shrink-0 sm:mt-0"
            />
            {validationMessage}
          </p>
        ) : null}
        {status === "not-connected" ? (
          <p
            id={statusId}
            className="flex items-start gap-1.5 font-medium text-[#31573F] sm:items-center"
          >
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 sm:mt-0" />
            Newsletter signup is not connected yet — please check back soon.
          </p>
        ) : null}
      </div>
    </form>
  )
}

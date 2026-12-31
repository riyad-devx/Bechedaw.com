"use client"

import { useState, type FormEvent } from "react"

import { useToast } from "@/components/ui/toast"

type FieldErrors = Partial<Record<"name" | "email" | "message", string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ContactPage() {
  const { addToast } = useToast()
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formStatus, setFormStatus] = useState<
    { type: "success" | "error"; text: string } | null
  >(null)

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setFormStatus(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: FieldErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()

    if (!trimmedName) {
      nextErrors.name = "Please enter your name."
    }
    if (!trimmedEmail) {
      nextErrors.email = "Please enter your email address."
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address."
    }
    if (!trimmedMessage) {
      nextErrors.message = "Please enter your message."
    }

    setFieldErrors(nextErrors)
    setFormStatus(null)

    if (Object.keys(nextErrors).length > 0) {
      addToast({
        title: "Validation error",
        description: "Please fix the highlighted fields before sending.",
        type: "error",
      })
      return
    }

    if (!contactEmail) {
      const message =
        "Contact email has not been configured yet. Please try again later."
      setFormStatus({ type: "error", text: message })
      addToast({ title: "Contact form unavailable", description: message, type: "error" })
      return
    }

    const subject = `Contact from ${trimmedName}`
    const body = [
      `Name: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      "",
      trimmedMessage,
    ].join("\n")

    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`

    const successText =
      "Your email app is opening with your message. Please press Send there to deliver it."
    setFormStatus({ type: "success", text: successText })
    addToast({
      title: "Email app opening",
      description: successText,
      type: "info",
    })
  }

  const inputClass =
    "h-[54px] w-full rounded-[10px] border border-[#D9DED9] bg-white px-4 text-[16px] text-[#14301F] outline-none transition placeholder:text-[#14301F]/35 focus:border-[#0E7A77] focus:ring-2 focus:ring-[#0E7A77]/15"

  return (
    <main className="min-h-[70vh] bg-white px-5 py-12 sm:px-6 sm:py-16">
      <section className="mx-auto w-full max-w-[760px]">
        <p className="text-[12px] font-bold tracking-[0.14em] text-[#0E7A77] uppercase">
          The Bechedaw Community
        </p>
        <h1 className="mt-3 text-[34px] leading-tight font-bold tracking-tight text-[#0B1F1A] sm:text-[42px]">
          We&rsquo;d love to hear from you.
        </h1>
        <p className="mt-3 text-[17px] leading-7 text-[#4B5563]">
          Have a question or a little feedback? Drop us a note.
        </p>

        <form
          noValidate
          onSubmit={handleSubmit}
          aria-label="Contact Bechedaw.com"
          className="mt-9 space-y-5"
        >
          <div>
            <label
              htmlFor="contact-name"
              className="mb-2 block text-[15px] font-semibold text-[#0B1F1A]"
            >
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                clearFieldError("name")
              }}
              autoComplete="name"
              maxLength={100}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "contact-name-error" : undefined
              }
              className={inputClass}
            />
            {fieldErrors.name ? (
              <p
                id="contact-name-error"
                role="alert"
                className="mt-1.5 text-sm text-[#8A2F1F]"
              >
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-2 block text-[15px] font-semibold text-[#0B1F1A]"
            >
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                clearFieldError("email")
              }}
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "contact-email-error" : undefined
              }
              className={inputClass}
            />
            {fieldErrors.email ? (
              <p
                id="contact-email-error"
                role="alert"
                className="mt-1.5 text-sm text-[#8A2F1F]"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-2 block text-[15px] font-semibold text-[#0B1F1A]"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                clearFieldError("message")
              }}
              maxLength={5000}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={
                fieldErrors.message ? "contact-message-error" : undefined
              }
              className="min-h-[120px] w-full resize-y rounded-[10px] border border-[#D9DED9] bg-white px-4 py-3 text-[16px] leading-7 text-[#14301F] outline-none transition placeholder:text-[#14301F]/35 focus:border-[#0E7A77] focus:ring-2 focus:ring-[#0E7A77]/15"
            />
            {fieldErrors.message ? (
              <p
                id="contact-message-error"
                role="alert"
                className="mt-1.5 text-sm text-[#8A2F1F]"
              >
                {fieldErrors.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            className="h-[56px] w-full rounded-[10px] bg-[#0E7A77] px-6 text-[16px] font-semibold text-white transition hover:bg-[#0B6462] focus-visible:ring-2 focus-visible:ring-[#0E7A77]/40 focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-px"
          >
            Send message
          </button>

          {formStatus ? (
            <p
              role={formStatus.type === "error" ? "alert" : "status"}
              className={
                formStatus.type === "error"
                  ? "rounded-xl border border-[#8A2F1F]/20 bg-[#FBEDE8] px-4 py-3 text-sm text-[#7E2A1C]"
                  : "rounded-xl border border-[#0E7A77]/20 bg-[#ECF6F5] px-4 py-3 text-sm text-[#0B5553]"
              }
            >
              {formStatus.text}
            </p>
          ) : null}
        </form>
      </section>
    </main>
  )
}

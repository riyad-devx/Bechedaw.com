"use client"

import { useId, useState } from "react"
import type { FormEvent } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  ShieldCheck,
} from "lucide-react"

import { FormField, authFieldClass } from "@/components/auth/form-field"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { PasswordInput } from "@/components/auth/password-input"
import { ProfileImageUpload } from "@/components/auth/profile-image-upload"
import { RoleSelector } from "@/components/auth/role-selector"
import { Button, buttonVariants } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import {
  validateProfileImageFile,
  validateRegistrationEmail,
  validateRegistrationName,
  validateRegistrationPassword,
  validateSignupRole,
  type SignupRole,
} from "@/lib/register-validation"
import { cn } from "@/lib/utils"

type FieldErrors = Partial<
  Record<"name" | "email" | "password" | "role" | "image", string>
>

type SubmitStatus = "idle" | "uploading" | "registering" | "success"

type ApiErrorPayload = {
  error?: unknown
  url?: unknown
}

async function uploadProfileImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)

  let response: Response
  try {
    response = await fetch("/api/upload/profile-image", {
      method: "POST",
      body: formData,
    })
  } catch {
    throw new Error(
      "We couldn't reach the image upload service. Please check your connection and try again."
    )
  }

  let payload: ApiErrorPayload | null = null
  try {
    payload = (await response.json()) as ApiErrorPayload
  } catch {
    payload = null
  }

  if (!response.ok || typeof payload?.url !== "string" || !payload.url) {
    throw new Error(
      typeof payload?.error === "string" && payload.error
        ? payload.error
        : "We couldn't upload your profile photo. Please try again."
    )
  }

  return payload.url
}

function RegistrationSuccess({ role }: { role: SignupRole }) {
  const isSeller = role === "seller"

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex animate-in flex-col items-center py-4 text-center duration-500 ease-out fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none sm:py-6"
    >
      <span
        className={cn(
          "grid size-16 place-items-center rounded-full",
          isSeller
            ? "bg-[#F4E9D3] text-[#8A5B17]"
            : "bg-[#E7EEDC] text-[#31573F]"
        )}
      >
        {isSeller ? (
          <Clock3 aria-hidden className="size-7" />
        ) : (
          <CheckCircle2 aria-hidden className="size-7" />
        )}
      </span>

      <p className="mt-5 text-[11px] font-semibold tracking-[0.2em] text-[#31573F] uppercase">
        {isSeller ? "Seller application received" : "Welcome to Bechedaw.com"}
      </p>

      <h2 className="mt-2 max-w-md [font-family:var(--font-display)] text-3xl leading-tight text-[#14301F] sm:text-4xl">
        {isSeller
          ? "Your seller account is pending Admin approval"
          : "Your buyer account is ready"}
      </h2>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#14301F]/70">
        {isSeller
          ? "You're signed in and can explore the marketplace right away. An Admin will review your seller application before you can create listings."
          : "You're signed in and can start browsing moderated listings from verified sellers right away."}
      </p>

      {isSeller ? (
        <div className="mt-5 flex w-full max-w-md items-start gap-2.5 rounded-2xl border border-[#8A5B17]/20 bg-[#F9F2E4] px-4 py-3 text-left text-[13px] leading-5 text-[#6B4610]">
          <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            Seller-only features stay locked until your application is approved.
            You can still sign in, browse listings, and update your profile.
          </span>
        </div>
      ) : null}

      <div className="mt-7 flex w-full max-w-md flex-col gap-2.5 sm:flex-row sm:justify-center">
        <Link
          href="/"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 rounded-full bg-[#14301F] px-6 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630] focus-visible:ring-[#31573F]/40"
          )}
        >
          Go to Home
          <ArrowRight aria-hidden className="size-4" />
        </Link>
        <Link
          href="/browse"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 rounded-full border-[#14301F]/20 bg-transparent px-6 text-sm font-semibold text-[#14301F] hover:bg-[#EDF3E4] hover:text-[#14301F] focus-visible:ring-[#31573F]/40"
          )}
        >
          Explore listings
        </Link>
      </div>
    </div>
  )
}

export function RegistrationForm() {
  const idPrefix = useId()
  const nameId = `${idPrefix}-name`
  const emailId = `${idPrefix}-email`
  const passwordId = `${idPrefix}-password`
  const roleId = `${idPrefix}-role`
  const imageId = `${idPrefix}-image`

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<SignupRole | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [status, setStatus] = useState<SubmitStatus>("idle")
  const [registeredRole, setRegisteredRole] = useState<SignupRole | null>(null)
  const { addToast } = useToast()

  const isBusy = status === "uploading" || status === "registering"

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const clearFormError = () => {
    if (formError) setFormError(null)
  }

  const handleImageErrorChange = (message: string | null) => {
    setFieldErrors((current) => {
      if (message) {
        if (current.image === message) return current
        return { ...current, image: message }
      }
      if (!current.image) return current
      const next = { ...current }
      delete next.image
      return next
    })
  }

  const validateNameField = () => {
    const error = validateRegistrationName(name)
    setFieldErrors((current) => {
      const next = { ...current }
      if (error) next.name = error
      else delete next.name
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

  const validatePasswordField = () => {
    const error = validateRegistrationPassword(password)
    setFieldErrors((current) => {
      const next = { ...current }
      if (error) next.password = error
      else delete next.password
      return next
    })
  }

  const handleSignUpError = (rawError: {
    code?: string
    message?: string
    status?: number
  }) => {
    const code = (rawError.code ?? "").toUpperCase()
    const message = rawError.message?.trim() ?? ""
    const normalizedMessage = message.toLowerCase()

    const setFieldError = (field: keyof FieldErrors, value: string) => {
      setFieldErrors((current) => ({ ...current, [field]: value }))
      addToast({
        title: "Signup failed",
        description: value,
        type: "error",
      })
    }

    if (
      code.includes("USER_ALREADY_EXISTS") ||
      code.includes("EMAIL_ALREADY") ||
      normalizedMessage.includes("already exists") ||
      normalizedMessage.includes("another email")
    ) {
      setFieldError(
        "email",
        "An account with this email already exists. Try logging in instead."
      )
      return
    }

    if (code.includes("INVALID_EMAIL")) {
      setFieldError("email", "Please enter a valid email address.")
      return
    }

    if (code.includes("PASSWORD")) {
      setFieldError(
        "password",
        message || "Please check your password and try again."
      )
      return
    }

    if (code === "INVALID_NAME") {
      setFieldError("name", message || "Please enter your name.")
      return
    }

    if (code === "INVALID_ROLE") {
      setFieldError(
        "role",
        message || "Please choose whether you want to buy or sell."
      )
      return
    }

    if (code === "INVALID_PROFILE_IMAGE") {
      setFieldError(
        "image",
        message || "Please upload your profile photo again."
      )
      return
    }

    const fallbackMessage =
      message && message.length <= 180
        ? message
        : "We couldn't create your account. Please try again."
    setFormError(fallbackMessage)
    addToast({
      title: "Signup failed",
      description: fallbackMessage,
      type: "error",
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isBusy) return

    const nextErrors: FieldErrors = {}

    const nameError = validateRegistrationName(name)
    if (nameError) nextErrors.name = nameError

    const emailError = validateRegistrationEmail(email)
    if (emailError) nextErrors.email = emailError

    const passwordError = validateRegistrationPassword(password)
    if (passwordError) nextErrors.password = passwordError

    const selectedRole: SignupRole | null = validateSignupRole(role)
      ? role
      : null
    if (!selectedRole) {
      nextErrors.role = "Please choose whether you want to buy or sell."
    }

    const imageError = imageFile
      ? validateProfileImageFile(imageFile)
      : "Please upload a profile photo."
    if (imageError) nextErrors.image = imageError

    setFieldErrors(nextErrors)
    setFormError(null)

    if (Object.keys(nextErrors).length > 0 || !selectedRole || !imageFile) {
      addToast({
        title: "Validation error",
        description:
          "Please fix the highlighted fields before creating your account.",
        type: "error",
      })
      return
    }

    if (isBusy) {
      return
    }

    try {
      setStatus("uploading")
      const imageUrl = await uploadProfileImage(imageFile)

      setStatus("registering")
      // signupRole is validated on the server in the sign-up hook only; it is
      // not a persisted user/account field, so it is added outside the
      // inferred user schema type while still being sent in the request body.
      const signUpPayload: Parameters<typeof authClient.signUp.email>[0] & {
        signupRole: SignupRole
      } = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: imageUrl,
        signupRole: selectedRole,
      }
      const { error } = await authClient.signUp.email(signUpPayload)

      if (error) {
        handleSignUpError({
          code: error.code,
          message: error.message,
          status: error.status,
        })
        setStatus("idle")
        return
      }

      setRegisteredRole(selectedRole)
      setStatus("success")
      // Show success toast
      addToast({
        title: "Signup successful",
        description: role === "seller"
          ? "Your seller application is pending admin approval"
          : "Welcome to Bechedaw.com",
        type: "success",
        duration: 5000,
      })
    } catch (error) {
      // Show error toast
      addToast({
        title: "Signup failed",
        description:
          error instanceof Error && error.message
            ? error.message
            : "Something went wrong. Please try again.",
        type: "error",
      })
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again."
      )
      setStatus("idle")
    }
  }

  if (status === "success" && registeredRole) {
    return <RegistrationSuccess role={registeredRole} />
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#31573F] uppercase">
          Create your account
        </p>
        <h2 className="mt-2 [font-family:var(--font-display)] text-3xl leading-tight text-[#14301F] sm:text-4xl">
          Join the Bechedaw community
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#14301F]/65">
          Fill in your details, upload a profile photo, and choose whether you
          want to buy or sell.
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

      <GoogleAuthButton
        disabled={isBusy}
        errorCallbackPath="/register"
        onError={setFormError}
      />
      <p className="mt-2.5 text-center text-xs leading-5 text-[#14301F]/55">
        New Google accounts start as Buyer accounts. You can apply to sell
        later from your dashboard.
      </p>

      <div className="my-6 flex items-center gap-3">
        <span aria-hidden className="h-px flex-1 bg-[#14301F]/12" />
        <span className="text-[11px] font-semibold tracking-[0.16em] text-[#14301F]/45 uppercase">
          Or continue with email
        </span>
        <span aria-hidden className="h-px flex-1 bg-[#14301F]/12" />
      </div>

      <form noValidate onSubmit={handleSubmit} className="space-y-5" aria-label="Create an account">
        <FormField id={nameId} label="Full name" error={fieldErrors.name}>
          <input
            id={nameId}
            name="name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              clearFieldError("name")
              clearFormError()
            }}
            onBlur={validateNameField}
            placeholder="e.g. Nusrat Jahan"
            autoComplete="name"
            maxLength={100}
            disabled={isBusy}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? `${nameId}-error` : undefined}
            className={authFieldClass(Boolean(fieldErrors.name))}
          />
        </FormField>

        <FormField id={emailId} label="Email address" error={fieldErrors.email}>
          <input
            id={emailId}
            name="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              clearFieldError("email")
              clearFormError()
            }}
            onBlur={validateEmailField}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            maxLength={254}
            disabled={isBusy}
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
            clearFormError()
          }}
          onBlur={validatePasswordField}
          error={fieldErrors.password}
          hint="At least 6 characters, including one uppercase and one lowercase letter."
          name="password"
          placeholder="Create a strong password"
          autoComplete="new-password"
          disabled={isBusy}
        />

        <ProfileImageUpload
          id={imageId}
          file={imageFile}
          onFileChange={(file) => {
            setImageFile(file)
            clearFormError()
          }}
          error={fieldErrors.image ?? null}
          onErrorChange={handleImageErrorChange}
          disabled={isBusy}
          uploading={status === "uploading"}
        />

        <RoleSelector
          id={roleId}
          value={role}
          onChange={(nextRole) => {
            setRole(nextRole)
            clearFieldError("role")
            clearFormError()
          }}
          error={fieldErrors.role}
          disabled={isBusy}
        />

        <Button
          type="submit"
          disabled={isBusy}
          className="h-12 w-full rounded-xl bg-[#14301F] px-5 text-sm font-semibold text-[#F7F3EA] shadow-[0_18px_34px_-20px_rgba(20,48,31,0.9)] transition-all hover:-translate-y-0.5 hover:bg-[#1F4630] focus-visible:ring-[#31573F]/40 motion-reduce:hover:translate-y-0"
        >
          {isBusy ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : null}
          {status === "uploading"
            ? "Uploading photo..."
            : status === "registering"
              ? "Creating account..."
              : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#14301F]/65">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#31573F] underline decoration-[#31573F]/35 underline-offset-4 transition-colors hover:text-[#14301F] hover:decoration-[#14301F] focus-visible:rounded focus-visible:ring-2 focus-visible:ring-[#31573F]/35 focus-visible:outline-none"
        >
          Log in
        </Link>
      </p>
    </div>
  )
}

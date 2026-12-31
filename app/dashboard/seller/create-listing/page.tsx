"use client"

import { useEffect, useId, useRef, useState } from "react"
import type { ChangeEvent, DragEvent, FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  ALLOWED_LISTING_IMAGE_TYPES,
  LISTING_CONDITIONS,
  LISTING_DESCRIPTION_MAX_LENGTH,
  LISTING_LOCATION_MAX_LENGTH,
  LISTING_TITLE_MAX_LENGTH,
  MAX_LISTING_IMAGES,
  validateListingForm,
  validateListingImageFile,
  type ListingCondition,
  type ListingFormErrors,
  type ListingFormValues,
} from "@/lib/listing-validation"
import {
  apiFetch,
  extractList,
  type Category,
  type Listing,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

type FormState = {
  title: string
  description: string
  categoryId: string
  condition: ListingCondition
  price: string
  location: string
}

type UploadedListingImage = {
  url: string
  name: string
}

type CategoriesStatus = "loading" | "ready" | "error"

type UploadResponse = {
  url?: unknown
  error?: unknown
}

type FormFieldName = keyof FormState | "images"

const FIELD_ORDER: FormFieldName[] = [
  "title",
  "description",
  "categoryId",
  "condition",
  "price",
  "location",
  "images",
]

async function uploadListingImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)

  let response: Response
  try {
    response = await fetch("/api/upload/listing-image", {
      method: "POST",
      body: formData,
    })
  } catch {
    throw new Error(
      "We couldn't reach the image upload service. Please check your connection and try again."
    )
  }

  let payload: UploadResponse | null = null
  try {
    payload = (await response.json()) as UploadResponse
  } catch {
    payload = null
  }

  if (!response.ok || typeof payload?.url !== "string" || !payload.url) {
    throw new Error(
      typeof payload?.error === "string" && payload.error
        ? payload.error
        : "We couldn't upload this image. Please try again."
    )
  }

  return payload.url
}

function FieldError({
  id,
  message,
}: {
  id: string
  message?: string | null
}) {
  if (!message) return null
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-5 font-medium text-[#8A2F1F]"
    >
      <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  )
}

function fieldInputClass(hasError: boolean) {
  return cn(
    "mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#14301F] placeholder:text-[#14301F]/40 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
    hasError
      ? "border-[#8A2F1F]/55 focus:border-[#8A2F1F] focus:ring-[#8A2F1F]/15"
      : "border-[#14301F]/15 focus:border-[#31573F] focus:ring-[#31573F]/20"
  )
}

export default function SellerCreateListingPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const user = useSessionUser()
  const userId = user?.id
  const idPrefix = useId()

  const fieldIds = {
    title: `${idPrefix}-title`,
    description: `${idPrefix}-description`,
    categoryId: `${idPrefix}-category`,
    condition: `${idPrefix}-condition`,
    price: `${idPrefix}-price`,
    location: `${idPrefix}-location`,
    images: `${idPrefix}-images`,
  }

  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesStatus, setCategoriesStatus] =
    useState<CategoriesStatus>("loading")
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [categoriesReloadKey, setCategoriesReloadKey] = useState(0)

  const [form, setForm] = useState<FormState>({
    title: "",
    description: "",
    categoryId: "",
    condition: "used",
    price: "",
    location: "",
  })
  const [images, setImages] = useState<UploadedListingImage[]>([])
  const [fieldErrors, setFieldErrors] = useState<ListingFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadingName, setUploadingName] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isBusy = isSubmitting || isUploading

  useEffect(() => {
    let cancelled = false
    setCategoriesStatus("loading")
    setCategoriesError(null)

    async function loadCategories() {
      try {
        const result = await apiFetch<unknown>("/category")
        const loaded = extractList<Category>(result, "categories")
          .filter((category) => {
            const id = category._id ?? category.id
            return (
              Boolean(id) &&
              typeof category.name === "string" &&
              category.name.trim().length > 0 &&
              category.isActive !== false
            )
          })
          .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""))

        if (cancelled) return
        setCategories(loaded)
        setCategoriesStatus("ready")
      } catch (err) {
        if (cancelled) return
        setCategories([])
        setCategoriesError(
          err instanceof Error
            ? err.message
            : "We couldn't load categories. Please try again."
        )
        setCategoriesStatus("error")
      }
    }

    void loadCategories()

    return () => {
      cancelled = true
    }
  }, [categoriesReloadKey])

  const valuesForValidation = (
    nextForm: FormState = form,
    nextImages: UploadedListingImage[] = images
  ): ListingFormValues => ({
    ...nextForm,
    images: nextImages.map((image) => image.url),
  })

  const applyFormPatch = (patch: Partial<FormState>) => {
    const nextForm = { ...form, ...patch }
    setForm(nextForm)
    setSubmitError(null)

    const patchedFields = Object.keys(patch) as (keyof FormState)[]
    if (!patchedFields.some((field) => fieldErrors[field])) {
      return
    }

    const validation = validateListingForm(
      valuesForValidation(nextForm, images)
    )
    setFieldErrors((current) => {
      const next = { ...current }
      for (const field of patchedFields) {
        if (validation[field]) next[field] = validation[field]
        else delete next[field]
      }
      return next
    })
  }

  const validateField = (field: keyof FormState) => {
    const validation = validateListingForm(valuesForValidation())
    setFieldErrors((current) => {
      const next = { ...current }
      if (validation[field]) next[field] = validation[field]
      else delete next[field]
      return next
    })
  }

  const handleFiles = async (selectedFiles: FileList | File[] | null) => {
    const incoming = Array.from(selectedFiles ?? [])
    if (incoming.length === 0 || isBusy) return

    setUploadError(null)

    const availableSlots = MAX_LISTING_IMAGES - images.length
    if (availableSlots <= 0) {
      setFieldErrors((current) => ({
        ...current,
        images: `You can upload up to ${MAX_LISTING_IMAGES} images.`,
      }))
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    const acceptedFiles: File[] = []
    let validationError: string | null = null

    for (const file of incoming) {
      if (acceptedFiles.length >= availableSlots) {
        validationError =
          validationError ??
          `You can upload up to ${MAX_LISTING_IMAGES} images.`
        break
      }

      const fileValidationError = validateListingImageFile(file)
      if (fileValidationError) {
        validationError =
          validationError ?? `${file.name}: ${fileValidationError}`
        continue
      }

      acceptedFiles.push(file)
    }

    if (acceptedFiles.length === 0) {
      setUploadError(validationError)
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    setIsUploading(true)
    try {
      for (const file of acceptedFiles) {
        setUploadingName(file.name)
        const url = await uploadListingImage(file)
        setImages((current) => [...current, { url, name: file.name }])
      }

      setFieldErrors((current) => {
        if (!current.images) return current
        const next = { ...current }
        delete next.images
        return next
      })
      setUploadError(validationError)
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "We couldn't upload this image. Please try again."
      )
    } finally {
      setUploadingName(null)
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleUploadChange = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFiles(event.target.files)
  }

  const handleUploadDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (isBusy) return
    void handleFiles(event.dataTransfer.files)
  }

  const handleRemoveImage = (indexToRemove: number) => {
    if (isBusy) return
    setImages((current) =>
      current.filter((_, index) => index !== indexToRemove)
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isBusy) return

    setSubmitError(null)

    const validationErrors = validateListingForm(
      valuesForValidation(form, images)
    )
    setFieldErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      addToast({
        title: "Validation error",
        description: "Please fix the highlighted fields before submitting.",
        type: "error",
      })
      const firstInvalid = FIELD_ORDER.find(
        (field) => validationErrors[field]
      )
      if (firstInvalid && firstInvalid !== "images") {
        const element = document.getElementById(fieldIds[firstInvalid])
        if (element instanceof HTMLElement) {
          element.focus({ preventScroll: true })
          element.scrollIntoView({ behavior: "smooth", block: "center" })
        }
      }
      return
    }

    setIsSubmitting(true)
    try {
      await apiFetch<{ listing?: Listing }>("/listing", {
        method: "POST",
        body: {
          title: form.title.trim(),
          description: form.description.trim(),
          categoryId: form.categoryId,
          condition: form.condition,
          price: Number(form.price),
          location: form.location.trim(),
          images: images.map((image) => image.url),
        },
      })

      addToast({
        title: "Listing created",
        description:
          "Your listing was submitted and is pending admin review.",
        type: "success",
      })
      router.push("/dashboard/seller/my-listings")
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to create listing. Please try again."
      addToast({
        title: "Could not create listing",
        description: message,
        type: "error",
      })
      setSubmitError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!userId) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">
        Loading seller account...
      </div>
    )
  }

  const validationMessages = Object.values(fieldErrors).filter(
    (message): message is string => Boolean(message)
  )
  const imagesErrorMessage = fieldErrors.images ?? uploadError

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#31573F] uppercase">
            Seller tools
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-[#14301F]">
            Create New Listing
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#14301F]/70">
            Add a product to your storefront. New listings are reviewed by an
            Admin before they go live.
          </p>
        </div>
        <Link
          href="/dashboard/seller/my-listings"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-[#14301F]/15 px-4 py-2 text-sm font-semibold text-[#14301F] transition-colors hover:bg-[#14301F]/5"
        >
          <ArrowLeft aria-hidden className="size-4" />
          My Listings
        </Link>
      </div>

      <div className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-5 shadow-sm sm:p-8">
        {submitError ? (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#8A2F1F]/25 bg-[#FEF3F2] px-4 py-3 text-sm leading-6 text-[#8A2F1F]"
          >
            <AlertCircle aria-hidden className="mt-1 size-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        ) : null}

        {validationMessages.length > 0 ? (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-[#8A2F1F]/25 bg-[#FEF3F2] px-4 py-3 text-sm text-[#8A2F1F]"
          >
            <p className="flex items-center gap-2 font-semibold">
              <AlertCircle aria-hidden className="size-4 shrink-0" />
              Please fix the following before submitting:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-9 text-[13px] leading-5">
              {validationMessages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-5"
          aria-label="Create listing"
        >
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={fieldIds.title}
                className="text-sm font-semibold text-[#14301F]"
              >
                Title <span aria-hidden className="text-[#8A2F1F]">*</span>
              </label>
              <span className="text-xs text-[#14301F]/50">
                {form.title.length}/{LISTING_TITLE_MAX_LENGTH}
              </span>
            </div>
            <input
              id={fieldIds.title}
              name="title"
              type="text"
              value={form.title}
              onChange={(event) =>
                applyFormPatch({ title: event.target.value })
              }
              onBlur={() => validateField("title")}
              maxLength={LISTING_TITLE_MAX_LENGTH}
              required
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={
                fieldErrors.title ? `${fieldIds.title}-error` : undefined
              }
              className={fieldInputClass(Boolean(fieldErrors.title))}
              placeholder="e.g., Vintage Leather Jacket"
            />
            <FieldError
              id={`${fieldIds.title}-error`}
              message={fieldErrors.title}
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={fieldIds.description}
                className="text-sm font-semibold text-[#14301F]"
              >
                Description{" "}
                <span aria-hidden className="text-[#8A2F1F]">*</span>
              </label>
              <span className="text-xs text-[#14301F]/50">
                {form.description.length}/
                {LISTING_DESCRIPTION_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id={fieldIds.description}
              name="description"
              value={form.description}
              onChange={(event) =>
                applyFormPatch({ description: event.target.value })
              }
              onBlur={() => validateField("description")}
              rows={5}
              maxLength={LISTING_DESCRIPTION_MAX_LENGTH}
              required
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={
                fieldErrors.description
                  ? `${fieldIds.description}-error`
                  : undefined
              }
              className={cn(
                fieldInputClass(Boolean(fieldErrors.description)),
                "resize-y"
              )}
              placeholder="Describe the item's condition, features, and anything a buyer should know..."
            />
            <FieldError
              id={`${fieldIds.description}-error`}
              message={fieldErrors.description}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor={fieldIds.categoryId}
                className="text-sm font-semibold text-[#14301F]"
              >
                Category <span aria-hidden className="text-[#8A2F1F]">*</span>
              </label>
              <select
                id={fieldIds.categoryId}
                name="categoryId"
                value={form.categoryId}
                onChange={(event) =>
                  applyFormPatch({ categoryId: event.target.value })
                }
                onBlur={() => validateField("categoryId")}
                required
                disabled={
                  isBusy ||
                  categoriesStatus === "loading" ||
                  categoriesStatus === "error"
                }
                aria-invalid={Boolean(fieldErrors.categoryId)}
                aria-describedby={
                  fieldErrors.categoryId
                    ? `${fieldIds.categoryId}-error`
                    : undefined
                }
                className={fieldInputClass(Boolean(fieldErrors.categoryId))}
              >
                <option value="">
                  {categoriesStatus === "loading"
                    ? "Loading categories..."
                    : categoriesStatus === "error"
                      ? "Categories unavailable"
                      : categories.length === 0
                        ? "No categories available"
                        : "Select a category"}
                </option>
                {categories.map((category) => {
                  const value = category._id ?? category.id ?? ""
                  return (
                    <option key={value} value={value}>
                      {category.name}
                    </option>
                  )
                })}
              </select>

              {categoriesStatus === "loading" ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#14301F]/60">
                  <Loader2 aria-hidden className="size-3.5 animate-spin" />
                  Loading categories from Bechedaw...
                </p>
              ) : null}

              {categoriesStatus === "error" ? (
                <div className="mt-2 flex flex-wrap items-start justify-between gap-2 rounded-xl border border-[#8A2F1F]/20 bg-[#FEF3F2] px-3 py-2 text-[13px] text-[#8A2F1F]">
                  <span className="flex items-start gap-1.5">
                    <AlertCircle
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>{categoriesError}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCategoriesReloadKey((current) => current + 1)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#8A2F1F]/25 px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-[#8A2F1F]/8"
                  >
                    <RefreshCw aria-hidden className="size-3.5" />
                    Retry
                  </button>
                </div>
              ) : null}

              {categoriesStatus === "ready" && categories.length === 0 ? (
                <p className="mt-2 flex items-start gap-1.5 rounded-xl border border-[#8A5B17]/20 bg-[#F9F2E4] px-3 py-2 text-[13px] leading-5 text-[#6B4610]">
                  <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                  No active categories are available yet. Please check back
                  later.
                </p>
              ) : null}

              <FieldError
                id={`${fieldIds.categoryId}-error`}
                message={fieldErrors.categoryId}
              />
            </div>

            <div>
              <label
                htmlFor={fieldIds.condition}
                className="text-sm font-semibold text-[#14301F]"
              >
                Condition{" "}
                <span aria-hidden className="text-[#8A2F1F]">*</span>
              </label>
              <select
                id={fieldIds.condition}
                name="condition"
                value={form.condition}
                onChange={(event) =>
                  applyFormPatch({
                    condition: event.target.value as ListingCondition,
                  })
                }
                onBlur={() => validateField("condition")}
                required
                disabled={isBusy}
                aria-invalid={Boolean(fieldErrors.condition)}
                aria-describedby={
                  fieldErrors.condition
                    ? `${fieldIds.condition}-error`
                    : undefined
                }
                className={fieldInputClass(Boolean(fieldErrors.condition))}
              >
                {LISTING_CONDITIONS.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select>
              <FieldError
                id={`${fieldIds.condition}-error`}
                message={fieldErrors.condition}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor={fieldIds.price}
                className="text-sm font-semibold text-[#14301F]"
              >
                Price <span aria-hidden className="text-[#8A2F1F]">*</span>
              </label>
              <input
                id={fieldIds.price}
                name="price"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  applyFormPatch({ price: event.target.value })
                }
                onBlur={() => validateField("price")}
                required
                disabled={isBusy}
                aria-invalid={Boolean(fieldErrors.price)}
                aria-describedby={
                  fieldErrors.price
                    ? `${fieldIds.price}-error`
                    : `${fieldIds.price}-hint`
                }
                className={fieldInputClass(Boolean(fieldErrors.price))}
                placeholder="0.00"
              />
              <p
                id={`${fieldIds.price}-hint`}
                className="mt-1.5 text-xs text-[#14301F]/55"
              >
                Enter a price greater than 0.
              </p>
              <FieldError
                id={`${fieldIds.price}-error`}
                message={fieldErrors.price}
              />
            </div>

            <div>
              <label
                htmlFor={fieldIds.location}
                className="text-sm font-semibold text-[#14301F]"
              >
                Location <span aria-hidden className="text-[#8A2F1F]">*</span>
              </label>
              <input
                id={fieldIds.location}
                name="location"
                type="text"
                value={form.location}
                onChange={(event) =>
                  applyFormPatch({ location: event.target.value })
                }
                onBlur={() => validateField("location")}
                maxLength={LISTING_LOCATION_MAX_LENGTH}
                required
                disabled={isBusy}
                aria-invalid={Boolean(fieldErrors.location)}
                aria-describedby={
                  fieldErrors.location
                    ? `${fieldIds.location}-error`
                    : undefined
                }
                className={fieldInputClass(Boolean(fieldErrors.location))}
                placeholder="City, Neighborhood"
              />
              <FieldError
                id={`${fieldIds.location}-error`}
                message={fieldErrors.location}
              />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={fieldIds.images}
                className="text-sm font-semibold text-[#14301F]"
              >
                Photos{" "}
                <span className="font-normal text-[#14301F]/50">
                  (optional)
                </span>
              </label>
              <span className="text-xs text-[#14301F]/50">
                {images.length}/{MAX_LISTING_IMAGES}
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-[#14301F]/60">
              Upload up to {MAX_LISTING_IMAGES} images (JPG, PNG, WebP, or GIF,
              max 5 MB each). Clear photos help your listing get approved
              faster.
            </p>

            <input
              ref={fileInputRef}
              id={fieldIds.images}
              name="images"
              type="file"
              accept={ALLOWED_LISTING_IMAGE_TYPES.join(",")}
              multiple
              className="sr-only"
              onChange={handleUploadChange}
              disabled={isBusy || images.length >= MAX_LISTING_IMAGES}
              aria-invalid={Boolean(imagesErrorMessage)}
              aria-describedby={
                imagesErrorMessage
                  ? `${fieldIds.images}-error`
                  : `${fieldIds.images}-hint`
              }
            />
            <p id={`${fieldIds.images}-hint`} className="sr-only">
              Upload up to {MAX_LISTING_IMAGES} images, each under 5 MB.
            </p>

            {images.length >= MAX_LISTING_IMAGES ? (
              <div className="mt-3 flex items-center gap-2 rounded-2xl border border-dashed border-[#14301F]/15 bg-white px-4 py-4 text-sm text-[#14301F]/65">
                <CheckCircle2
                  aria-hidden
                  className="size-4 shrink-0 text-[#31573F]"
                />
                You&apos;ve reached the {MAX_LISTING_IMAGES}-image limit. Remove
                a photo to upload another.
              </div>
            ) : (
              <label
                htmlFor={fieldIds.images}
                onDragOver={(event) => {
                  event.preventDefault()
                  if (!isBusy) setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleUploadDrop}
                aria-disabled={isBusy}
                className={cn(
                  "mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-7 text-center transition-all duration-200 focus-within:ring-2 focus-within:ring-[#31573F]/30 focus-within:ring-offset-2 focus-within:ring-offset-white",
                  isDragging
                    ? "border-[#31573F] bg-[#EDF3E4]"
                    : "border-[#14301F]/20 bg-white hover:border-[#31573F]/50 hover:bg-white",
                  isBusy && "pointer-events-none opacity-60"
                )}
              >
                <span className="grid size-11 place-items-center rounded-full bg-[#E7EEDC] text-[#31573F]">
                  {isUploading ? (
                    <Loader2
                      aria-hidden
                      className="size-5 animate-spin"
                    />
                  ) : (
                    <UploadCloud aria-hidden className="size-5" />
                  )}
                </span>
                <span className="text-sm font-semibold text-[#14301F]">
                  {isUploading
                    ? `Uploading ${uploadingName ?? "image"}...`
                    : "Click to upload or drag and drop"}
                </span>
                <span className="text-xs text-[#14301F]/55">
                  JPG, PNG, WebP, or GIF · up to 5 MB each
                </span>
              </label>
            )}

            {isUploading ? (
              <p
                role="status"
                aria-live="polite"
                className="mt-2 flex items-center gap-1.5 text-xs text-[#14301F]/70"
              >
                <Loader2 aria-hidden className="size-3.5 animate-spin" />
                Uploading {uploadingName ?? "image"}... Please wait.
              </p>
            ) : null}

            {images.length > 0 ? (
              <ul
                aria-label="Uploaded listing photos"
                className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                {images.map((image, index) => (
                  <li
                    key={`${image.url}-${index}`}
                    className="overflow-hidden rounded-2xl border border-[#14301F]/10 bg-white"
                  >
                    <div className="relative aspect-[4/3] bg-[#E7EEDC]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.url}
                        alt={`Uploaded listing photo ${index + 1}: ${image.name}`}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2">
                      <span className="truncate text-xs text-[#14301F]/65">
                        {image.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        disabled={isBusy}
                        aria-label={`Remove ${image.name}`}
                        className="inline-flex shrink-0 items-center justify-center rounded-lg p-1.5 text-[#8A2F1F] transition-colors hover:bg-[#8A2F1F]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A2F1F]/30 disabled:pointer-events-none disabled:opacity-50"
                      >
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}

            <FieldError
              id={`${fieldIds.images}-error`}
              message={imagesErrorMessage}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#14301F]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-xs leading-5 text-[#14301F]/60 sm:max-w-md">
              <ShieldCheck
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-[#31573F]"
              />
              New listings start with Pending status. An Admin reviews every
              listing before it appears publicly.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/dashboard/seller/my-listings"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#14301F]/20 px-6 text-sm font-semibold text-[#14301F] transition-colors hover:bg-[#14301F]/5"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#14301F] px-6 text-sm font-semibold text-[#F7F3EA] transition-colors hover:bg-[#1F4630] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31573F]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                    Creating listing...
                  </>
                ) : (
                  "Create Listing"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

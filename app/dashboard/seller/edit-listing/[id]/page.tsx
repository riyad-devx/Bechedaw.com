"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

import { SellerDashboardGate } from "@/components/seller-dashboard-gate"
import { useToast } from "@/components/ui/toast"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  extractList,
  getImageUrls,
  type Category,
  type Listing,
} from "@/lib/server-api"

const inputClass =
  "mt-1 block w-full rounded-xl border border-[#14301F]/15 bg-white px-3.5 py-2.5 text-sm text-[#14301F] outline-none transition focus:border-[#31573F] focus:ring-2 focus:ring-[#31573F]/15"

export default function SellerEditListingPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { addToast } = useToast()
  const listingId = params.id
  const user = useSessionUser()
  const userId = user?.id

  const [listing, setListing] = useState<Listing | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    condition: "used",
    price: "",
    location: "",
    images: "",
  })
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (!listingId || !userId) {
      setIsLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      try {
        const [listingResult, categoryResult] = await Promise.allSettled([
          apiFetch<{ listing?: Listing | null }>(
            `/listing/${encodeURIComponent(listingId)}`
          ),
          apiFetch<unknown>("/category"),
        ])
        if (cancelled) return

        if (listingResult.status === "rejected") {
          throw listingResult.reason
        }
        const found = listingResult.value?.listing ?? null
        if (!found || String(found.sellerId) !== String(userId)) {
          setLoadError(
            !found
              ? "Listing not found."
              : "You can only edit listings that belong to your seller account."
          )
          return
        }

        setListing(found)
        setForm({
          title: found.title ?? "",
          description: found.description ?? "",
          categoryId: found.categoryId ? String(found.categoryId) : "",
          condition: found.condition ?? "used",
          price:
            typeof found.price === "number" && found.price > 0 ? String(found.price) : "",
          location: found.location ?? "",
          images: getImageUrls(found.images).join("\n"),
        })

        if (categoryResult.status === "fulfilled") {
          setCategories(
            extractList<Category>(categoryResult.value, "categories").filter(
              (category) => category.isActive !== false
            )
          )
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load listing details."
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [listingId, userId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!listingId) return

    const price = Number(form.price)
    if (!form.title.trim() || !form.description.trim()) {
      const message = "Title and description are required."
      setSaveError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      return
    }
    if (!form.categoryId) {
      const message = "Please select a category."
      setSaveError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      const message = "Price must be a number greater than 0."
      setSaveError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      return
    }
    if (!form.location.trim()) {
      const message = "Location is required."
      setSaveError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      return
    }

    setIsSaving(true)
    setSaveError(null)
    try {
      await apiFetch(`/listing/${encodeURIComponent(listingId)}`, {
        method: "PATCH",
        body: {
          title: form.title.trim(),
          description: form.description.trim(),
          categoryId: form.categoryId,
          condition: form.condition,
          price,
          location: form.location.trim(),
          images: form.images
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
        },
      })
      addToast({
        title: "Listing updated",
        description:
          "Your changes were saved and the listing is pending admin review.",
        type: "success",
      })
      router.push("/dashboard/seller/my-listings")
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update listing. Please try again."
      setSaveError(message)
      addToast({
        title: "Could not update listing",
        description: message,
        type: "error",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <SellerDashboardGate>
      <div className="mx-auto max-w-2xl">
        {isLoading ? (
          <div className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-8 text-sm text-[#14301F]/65">
            Loading listing…
          </div>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-[#8A2F1F]/20 bg-white p-6">
            <p className="text-sm text-[#8A2F1F]">{loadError}</p>
            <Link
              href="/dashboard/seller/my-listings"
              className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
            >
              Back to My Listings
            </Link>
          </div>
        ) : !listing ? (
          <div className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-8 text-sm text-[#14301F]/65">
            Listing not found.{" "}
            <Link href="/dashboard/seller/my-listings" className="font-semibold text-[#1F4630] underline">
              Back to My Listings
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-6 sm:p-8">
            <Link
              href="/dashboard/seller/my-listings"
              className="text-sm font-medium text-[#55745D] hover:text-[#14301F] hover:underline"
            >
              ← Back to My Listings
            </Link>
            <h1 className="mt-3 text-2xl font-semibold text-[#14301F]">Edit Listing</h1>
            <p className="mt-1 text-sm text-[#14301F]/65">
              Status: <span className="font-medium capitalize">{listing.status ?? "pending"}</span>.
              Edited listings are sent back to Admin for approval before going live again.
            </p>

            {saveError ? (
              <p role="alert" className="mt-4 rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-3.5 text-sm text-[#8A2F1F]">
                {saveError}
              </p>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="edit-title" className="block text-sm font-medium text-[#14301F]">
                  Title
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  required
                  maxLength={120}
                  className={inputClass}
                  placeholder="e.g., Vintage Leather Jacket"
                />
              </div>

              <div>
                <label htmlFor="edit-description" className="block text-sm font-medium text-[#14301F]">
                  Description
                </label>
                <textarea
                  id="edit-description"
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  rows={4}
                  required
                  maxLength={2000}
                  className={inputClass}
                  placeholder="Describe the condition, features, and details of your item..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-category" className="block text-sm font-medium text-[#14301F]">
                    Category
                  </label>
                  <select
                    id="edit-category"
                    value={form.categoryId}
                    onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
                    required
                    className={inputClass}
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => {
                      const id = category._id ?? category.id
                      if (!id) return null
                      return (
                        <option key={id} value={id}>
                          {category.name ?? "Unnamed category"}
                        </option>
                      )
                    })}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-condition" className="block text-sm font-medium text-[#14301F]">
                    Condition
                  </label>
                  <select
                    id="edit-condition"
                    value={form.condition}
                    onChange={(event) => setForm({ ...form, condition: event.target.value })}
                    className={inputClass}
                  >
                    <option value="new">New</option>
                    <option value="like-new">Like new</option>
                    <option value="used">Used</option>
                    <option value="refurbished">Refurbished</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-price" className="block text-sm font-medium text-[#14301F]">
                    Price (৳)
                  </label>
                  <input
                    id="edit-price"
                    type="number"
                    value={form.price}
                    onChange={(event) => setForm({ ...form, price: event.target.value })}
                    min="1"
                    step="0.01"
                    required
                    className={inputClass}
                    placeholder="0"
                  />
                </div>

                <div>
                  <label htmlFor="edit-location" className="block text-sm font-medium text-[#14301F]">
                    Location
                  </label>
                  <input
                    id="edit-location"
                    type="text"
                    value={form.location}
                    onChange={(event) => setForm({ ...form, location: event.target.value })}
                    required
                    maxLength={120}
                    className={inputClass}
                    placeholder="City, Neighborhood"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-images" className="block text-sm font-medium text-[#14301F]">
                  Images (one URL per line)
                </label>
                <p className="mt-1 mb-2 text-xs text-[#14301F]/55">
                  Enter one image URL per line. Leave blank if there are no images.
                </p>
                <textarea
                  id="edit-images"
                  value={form.images}
                  onChange={(event) => setForm({ ...form, images: event.target.value })}
                  rows={3}
                  className={inputClass}
                  placeholder={"https://example.com/image1.jpg\nhttps://example.com/image2.jpg"}
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? "Updating…" : "Update Listing"}
                </button>
                <Link
                  href="/dashboard/seller/my-listings"
                  className="rounded-full border border-[#14301F]/15 px-5 py-2.5 text-sm font-semibold text-[#14301F] hover:bg-white"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        )}
      </div>
    </SellerDashboardGate>
  )
}

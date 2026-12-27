"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { SellerDashboardGate } from "@/components/seller-dashboard-gate"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  Category,
  extractList,
  Listing,
  formatPrice,
  getImageUrls,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

export default function SellerEditListingPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const listingId = params.id
  const user = useSessionUser()
  const userId = user?.id

  const [listing, setListing] = useState<Listing | null>(null)
  const [categories, setCategories] = useState<Array<{ _id?: string; id?: string; name?: string }>>([])
  const [form, setForm] = useState<{
    title: string
    description: string
    categoryId: string | null
    condition: string
    price: number
    location: string
    images: string
    isEditing: boolean
  }>({
    title: "",
    description: "",
    categoryId: null,
    condition: "used",
    price: 0,
    location: "",
    images: "",
    isEditing: false,
  })

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load listing details
  useEffect(() => {
    if (!listingId || !userId) {
      setIsLoading(false)
      return
    }

    async function loadListing() {
      try {
        // Fetch the listing
        const result = await apiFetch<Listing>(`/api/listing/${listingId}`)
        if (result && result._id) {
          setListing(result)
          setForm({
            title: result.title || "",
            description: result.description || "",
            categoryId: result.categoryId || null,
            condition: result.condition || "used",
            price: result.price || 0,
            location: result.location || "",
            images: getImageUrls(result.images).join("\n"),
            isEditing: true,
          })
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load listing details."
        )
      } finally {
        setIsLoading(false)
      }
    }

    loadListing()
  }, [listingId, userId])

  // Load categories
  useEffect(() => {
    if (!userId) {
      setIsLoading(false)
      return
    }

    async function loadCategories() {
      try {
        const result = await apiFetch<unknown>("/api/category")
        if (result) {
          setCategories(
            extractList<Category>(result, "categories").filter(
              (category) => category.isActive !== false
            )
          )
        }
      } catch (err) {
        // Categories may not exist yet, that's ok
      }
    }

    loadCategories()
  }, [userId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId || !listingId) return

    try {
      setError(null)
      await apiFetch<Listing>(`/api/listing/${listingId}`, {
        method: "PATCH",
        body: {
          title: form.title,
          description: form.description,
          categoryId: form.categoryId || null,
          condition: form.condition,
          price: form.price,
          location: form.location || null,
          images: form.images
            .split("\n")
            .filter((s) => s.trim())
            .map((s) => s.trim()),
        },
      })

      router.push("/dashboard/seller/my-listings")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update listing. Please try again."
      )
    }
  }

  if (!userId) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">
        Please log in to edit listings.
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <p role="alert" className="text-sm text-[#8A2F1F]">{error}</p>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="p-8 text-center text-[#14301F]/70">
        <p>Listing not found.</p>
        <a href="/dashboard/seller/my-listings" className="font-medium text-[#1F4630]">Back to My Listings</a>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <SellerDashboardGate>

        <div className="px-6 py-8 bg-white/60 rounded-2xl border border-[#14301F]/10">
          <h1 className="text-2xl font-semibold text-[#14301F]">
            Edit Listing
          </h1>
          <p className="text-sm text-[#14301F]/70">Modify your product details</p>

          {error && (
            <div role="alert" className="mt-3 p-3 rounded bg-[#FEF3F2] border border-red-500/30 text-red-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                required
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                )}
                placeholder={listing?.title ?? "e.g., Vintage Leather Jacket"}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                rows={3}
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors resize-none"
                )}
                placeholder={listing?.description ?? "Describe the condition, features, and details of your item..."}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-2">
                  Category
                </label>
                <select
                  value={form.categoryId || ""}
                  onChange={(e) =>
                    setForm({ ...form, categoryId: e.target.value || null })
                  }
                  className={cn(
                    "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                  )}
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option
                      key={cat._id ?? cat.id ?? cat.name ?? "cat"}
                      value={cat._id ?? cat.id ?? ""}
                    >
                      {cat.name ?? cat.id ?? "Unknown"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-2">
                  Condition
                </label>
                <select
                  value={form.condition}
                  onChange={(e) =>
                    setForm({ ...form, condition: e.target.value })
                  }
                  className={cn(
                    "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                  )}
                >
                  <option value="new">New</option>
                  <option value="like-new">Like new</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Price
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: Number(e.target.value) || 0 })
                }
                min="0"
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                )}
                placeholder={listing?.price != null ? String(listing.price) : "0"}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                )}
                placeholder={listing?.location ?? "City, Neighborhood"}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Images (one URL per line)
              </label>
              <p className="text-xs text-[#14301F]/60 mb-2">
                Enter one image URL per line. Leave blank if no images.
              </p>
              <textarea
                value={form.images}
                onChange={(e) =>
                  setForm({ ...form, images: e.target.value })
                }
                rows={3}
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors resize-none"
                )}
                placeholder={
                  getImageUrls(listing.images).join("\n") ||
                  "https://example.com/image1.jpg\nhttps://example.com/image2.jpg"
                }
              />
            </div>

            <button
              type="submit"
              disabled={!form.title || form.price <= 0}
              className={cn(
                "w-full rounded-md border border-[#1F4630] px-4 py-2 bg-[#1F4630] text-sm font-semibold text-white hover:bg-[#1F4630]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {form.isEditing ? "Update Listing" : "Create Listing"}
            </button>
          </form>
        </div>
      </SellerDashboardGate>
    </div>
  )
}
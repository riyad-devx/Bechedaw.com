import type { Category } from "@/lib/server-api"

/**
 * Centralized fallback images used only when a category has no image URL.
 * These are generic marketplace-appropriate images, never fake category data.
 */
const FALLBACK_IMAGES: Record<string, string> = {
  electronics: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
  furniture: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
  vehicles: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80",
  books: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1200&q=80",
  fashion: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80",
  "home appliances": "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=1200&q=80",
  "toys & games": "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=1200&q=80",
  "garden & outdoor": "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80",
  "sports & fitness": "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80",
}

function normalizeKey(value: string | undefined | null): string {
  return (value ?? "").trim().toLowerCase()
}

function fallbackFor(category: Category | null | undefined): string | undefined {
  if (category?.slug) {
    const bySlug = FALLBACK_IMAGES[normalizeKey(category.slug)]
    if (bySlug) return bySlug
  }
  if (category?._id) {
    const byId = FALLBACK_IMAGES[normalizeKey(category._id)]
    if (byId) return byId
  }
  const byName = FALLBACK_IMAGES[normalizeKey(category?.name)]
  return byName
}

export function getCategoryImageUrl(category?: Category | null): string | undefined {
  if (category?.image && category.image.trim()) {
    return category.image.trim()
  }
  return fallbackFor(category ?? null)
}

export function getCategoryFallbackImageUrl(category?: Category | null): string | undefined {
  return fallbackFor(category ?? null)
}

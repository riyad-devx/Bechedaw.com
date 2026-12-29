export const SERVER_API_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL ?? "http://localhost:5000"

export type ApiQueryValue = string | number | boolean | null | undefined
export type ApiQuery = Record<string, ApiQueryValue>

export interface ApiFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  query?: ApiQuery
  includeAuth?: boolean
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function getAccessToken(): Promise<string | null> {
  try {
    // Better Auth keeps its session cookie HttpOnly. Ask its JWT endpoint to
    // exchange that cookie for a short-lived bearer token instead of reading
    // a cookie that browser JavaScript cannot access.
    const response = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    })
    if (!response.ok) return null

    const result = (await response.json()) as { token?: unknown }
    return typeof result.token === "string" ? result.token : null
  } catch {
    return null
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { method = "GET", body, query, includeAuth = true } = options

  const url = new URL(path, SERVER_API_URL)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value))
      }
    }
  }

  const headers: Record<string, string> = {}
  const token = includeAuth ? await getAccessToken() : null
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let payload: BodyInit | undefined
  if (body !== undefined) {
    headers["Content-Type"] = "application/json"
    payload = JSON.stringify(body)
  }

  let response: Response
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body: payload,
      credentials: "include",
    })
  } catch {
    throw new ApiError(
      "We couldn't reach the Bechedaw server. Please check your connection and try again.",
      0
    )
  }

  const text = await response.text()
  let parsed: unknown = null
  if (text) {
    try {
      parsed = JSON.parse(text)
    } catch {
      parsed = text
    }
  }

  if (!response.ok) {
    throw new ApiError(
      extractApiErrorMessage(parsed, response.status),
      response.status
    )
  }

  if (
    parsed !== null &&
    typeof parsed === "object" &&
    !Array.isArray(parsed) &&
    "success" in parsed &&
    "data" in parsed
  ) {
    return (parsed as { data: T }).data
  }

  return parsed as T
}

// Normalizes list responses that may be a raw array or wrapped in an object
// like { listings: [...] } / { orders: [...] } after apiFetch unwraps `data`.
export function extractList<T>(payload: unknown, key: string): T[] {
  if (Array.isArray(payload)) {
    return payload as T[]
  }
  if (payload !== null && typeof payload === "object") {
    const record = payload as Record<string, unknown>
    if (Array.isArray(record[key])) {
      return record[key] as T[]
    }
  }
  return []
}

function extractApiErrorMessage(payload: unknown, status: number): string {
  if (payload !== null && typeof payload === "object") {
    const record = payload as Record<string, unknown>
    if (typeof record.error === "string" && record.error) {
      return record.error
    }
    if (record.error !== null && typeof record.error === "object") {
      const inner = record.error as Record<string, unknown>
      if (typeof inner.message === "string" && inner.message) {
        return inner.message
      }
    }
    if (typeof record.message === "string" && record.message) {
      return record.message
    }
  }
  return `The request failed with status ${status}. Please try again.`
}

export interface Category {
  _id?: string
  id?: string
  name?: string
  slug?: string
  description?: string
  image?: string
  isActive?: boolean
}

export interface Listing {
  _id?: string
  id?: string
  title?: string
  description?: string
  categoryId?: string | null
  category?: unknown
  condition?: string | null
  price?: number | null
  location?: string | null
  images?: unknown
  status?: string | null
  views?: number | null
  createdAt?: string | Date | null
  sellerId?: string | null
  sellerName?: string | null
  seller?: unknown
}

export interface Order {
  _id?: string
  id?: string
  buyerId?: string | null
  buyerName?: string | null
  buyer?: unknown
  sellerId?: string | null
  sellerName?: string | null
  seller?: unknown
  listingId?: string | null
  listingTitle?: string | null
  listing?: unknown
  amount?: number | null
  status?: string | null
  paymentStatus?: string | null
  createdAt?: string | Date | null
}

export interface UserProfile {
  businessName?: string | null
  businessDescription?: string | null
  contactInfo?: string | null
  image?: string | null
}

export function getListingId(listing: Listing): string | undefined {
  return listing._id ?? listing.id
}

export function getOrderId(order: Order): string | undefined {
  return order._id ?? order.id
}

export function getImageUrls(images: unknown): string[] {
  if (!images) {
    return []
  }
  if (typeof images === "string") {
    return images.trim() ? [images.trim()] : []
  }
  if (!Array.isArray(images)) {
    return []
  }
  const urls: string[] = []
  for (const image of images) {
    if (typeof image === "string") {
      if (image.trim()) {
        urls.push(image.trim())
      }
    } else if (image !== null && typeof image === "object") {
      const record = image as Record<string, unknown>
      const url = record.url ?? record.objectKey ?? record.link
      if (typeof url === "string" && url) {
        urls.push(url)
      }
    }
  }
  return urls
}

export function formatPrice(price: number | null | undefined): string {
  if (typeof price !== "number" || Number.isNaN(price)) {
    return "—"
  }
  return price.toLocaleString("en-US")
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) {
    return "—"
  }
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return "—"
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function getOrderBuyerLabel(order: Order): string {
  if (order.buyerName) {
    return order.buyerName
  }
  if (typeof order.buyer === "string" && order.buyer) {
    return order.buyer
  }
  if (order.buyer !== null && typeof order.buyer === "object") {
    const buyer = order.buyer as Record<string, unknown>
    if (typeof buyer.name === "string" && buyer.name) {
      return buyer.name
    }
  }
  if (order.buyerId) {
    return order.buyerId
  }
  return "—"
}

export function getOrderSellerLabel(order: Order): string {
  if (order.sellerName) {
    return order.sellerName
  }
  if (typeof order.seller === "string" && order.seller) {
    return order.seller
  }
  if (order.seller !== null && typeof order.seller === "object") {
    const seller = order.seller as Record<string, unknown>
    if (typeof seller.name === "string" && seller.name) {
      return seller.name
    }
  }
  if (order.sellerId) {
    return order.sellerId
  }
  return "—"
}

export function getListingTitle(listing: Listing): string {
  return typeof listing.title === "string" && listing.title
    ? listing.title
    : "Untitled listing"
}

export function getOrderListingTitle(order: Order): string {
  if (order.listingTitle) {
    return order.listingTitle
  }
  if (typeof order.listing === "string" && order.listing) {
    return order.listing
  }
  if (order.listing !== null && typeof order.listing === "object") {
    const listing = order.listing as Record<string, unknown>
    if (typeof listing.title === "string" && listing.title) {
      return listing.title
    }
  }
  return "—"
}

export function getListingCategoryLabel(
  listing: Listing,
  categories?: Category[]
): string {
  if (typeof listing.category === "string" && listing.category) {
    return listing.category
  }
  if (
    listing.category !== null &&
    typeof listing.category === "object"
  ) {
    const category = listing.category as Record<string, unknown>
    if (typeof category.name === "string" && category.name) {
      return category.name
    }
  }
  if (listing.categoryId && categories) {
    const match = categories.find(
      (item) => (item._id ?? item.id) === listing.categoryId
    )
    if (match?.name) {
      return match.name
    }
  }
  return "—"
}

export function isPaidOrder(order: Order): boolean {
  const status =
    typeof order.status === "string" ? order.status.toLowerCase() : ""
  const paymentStatus =
    typeof order.paymentStatus === "string"
      ? order.paymentStatus.toLowerCase()
      : ""
  return status === "paid" || status === "delivered" || paymentStatus === "paid"
}

export function isPendingShipmentOrder(order: Order): boolean {
  const status =
    typeof order.status === "string" ? order.status.toLowerCase() : ""
  const paymentStatus = typeof order.paymentStatus === "string" ? order.paymentStatus.toLowerCase() : ""; return (status === "confirmed" || status === "pending_shipment") && paymentStatus === "paid"
}

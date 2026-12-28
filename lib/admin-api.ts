import { apiFetch, extractList } from "./server-api"

export interface AdminOverview {
  totalUsers: number
  totalSellers: number
  totalListings: number
  totalOrders: number
  totalRevenue: number
  monthlyListings: Array<{ month: string; count: number }>
  monthlyOrders: Array<{ month: string; count: number }>
}

export interface AdminUser {
  _id: string
  name: string
  email: string
  role: string
  sellerStatus: string | null
  isBanned: boolean
  orderCount?: number
  listingCount?: number
}

export interface AdminOrder {
  _id: string
  status: string
  paymentStatus: string
  amount: number
  createdAt: string
  buyerName?: string
  sellerName?: string
  listingTitle?: string
}

export interface AdminListing {
  _id: string
  title: string
  description: string
  categoryId: string
  categoryName?: string
  condition: string
  price: number
  location: string
  sellerId: string
  sellerName?: string
  status: string
  isFeatured: boolean
  views: number
  createdAt: string
}

export interface AdminSeller {
  _id: string
  name: string
  email: string
  role: string
  sellerStatus: string
  isBanned: boolean
  listingCount: number
  orderCount: number
}

export interface SellerApplication {
  _id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: string
  reviewedBy: string | null
  reviewedAt: string | null
  createdAt: string
}

export interface AdminUserDetail extends AdminUser {
  businessName: string
  businessDescription: string
  profileImage: string | null
  orders: AdminOrder[]
  listings: AdminListing[]
}

export interface AdminSellerDetail extends AdminSeller {
  listings: AdminListing[]
  orders: AdminOrder[]
  applications: SellerApplication[]
}

export interface AdminTransaction {
  _id: string
  transactionId: string
  amount: number
  method: string
  status: string
  orderId: string
  buyerName?: string
  sellerName?: string
}

export interface AdminReview {
  _id: string
  rating: number
  comment: string
  createdAt: string
  orderId: string
  listingTitle?: string
  reviewerName?: string
}

export interface AdminCategory {
  _id?: string
  name?: string
  description?: string
  image?: string
  isActive?: boolean
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const data = await apiFetch<{ overview: AdminOverview }>("/api/admin/overview")
  return data.overview
}

export async function fetchAdminUsers(
  query?: Record<string, string>
): Promise<AdminUser[]> {
  const data = await apiFetch<unknown>("/api/admin/users", query ? { query } : undefined)
  return extractList<AdminUser>(data, "users")
}

export async function fetchAdminUser(id: string): Promise<AdminUserDetail> {
  const data = await apiFetch<{ user: AdminUserDetail }>(`/api/admin/users/${id}`)
  return data.user
}

export async function fetchAdminSellers(
  query?: Record<string, string>
): Promise<AdminSeller[]> {
  const data = await apiFetch<unknown>("/api/admin/sellers", query ? { query } : undefined)
  return extractList<AdminSeller>(data, "sellers")
}

export async function fetchAdminSeller(id: string): Promise<AdminSellerDetail> {
  const data = await apiFetch<{ seller: AdminSellerDetail }>(`/api/admin/sellers/${id}`)
  return data.seller
}

export async function fetchAdminListings(
  query?: Record<string, string>
): Promise<AdminListing[]> {
  const data = await apiFetch<unknown>("/api/admin/listings", query ? { query } : undefined)
  return extractList<AdminListing>(data, "listings")
}

export async function fetchAdminListing(id: string): Promise<AdminListing> {
  const data = await apiFetch<{ listing: AdminListing }>(`/api/admin/listings/${id}`)
  return data.listing
}

export async function fetchAdminOrders(
  query?: Record<string, string>
): Promise<AdminOrder[]> {
  const data = await apiFetch<unknown>("/api/admin/orders", query ? { query } : undefined)
  return extractList<AdminOrder>(data, "orders")
}

export async function fetchAdminOrder(id: string): Promise<AdminOrder> {
  const data = await apiFetch<{ order: AdminOrder }>(`/api/admin/orders/${id}`)
  return data.order
}

export async function fetchAdminTransactions(): Promise<AdminTransaction[]> {
  const data = await apiFetch<unknown>("/api/admin/transactions")
  return extractList<AdminTransaction>(data, "transactions")
}

export async function fetchAdminReviews(): Promise<AdminReview[]> {
  const data = await apiFetch<unknown>("/api/admin/reviews")
  return extractList<AdminReview>(data, "reviews")
}

export async function fetchAdminCategories(): Promise<AdminCategory[]> {
  const data = await apiFetch<unknown>("/api/category")
  return extractList<AdminCategory>(data, "categories")
}

export async function fetchSellerApplications(): Promise<SellerApplication[]> {
  const data = await apiFetch<unknown>("/api/seller-application")
  return extractList<SellerApplication>(data, "applications")
}

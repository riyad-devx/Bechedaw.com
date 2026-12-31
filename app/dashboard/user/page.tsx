"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Heart, Package, Wallet } from "lucide-react"

import { UserDashboardGate } from "@/components/user-dashboard-gate"
import { apiFetch, formatDate, formatPrice } from "@/lib/server-api"

interface UserProfile {
  totalOrders?: number
  totalSpent?: number
  wishlistCount?: number
}

interface UserOrders {
  orders: { id: string; title: string; amount: number; paymentStatus: string; status: string; createdAt: string }[]
}

interface UserReview {
  id: string
  rating: number
  comment: string
  createdAt: string | Date
  listingTitle: string
  sellerName: string
}

interface UserReviews {
  reviews: UserReview[]
}

export default function UserDashboardPage() {
  const [stats, setStats] = useState<UserProfile>({
    totalOrders: 0,
    totalSpent: 0,
    wishlistCount: 0,
  })
  const [recentOrders, setRecentOrders] = useState<{ id: string; title: string; amount: number; paymentStatus: string; status: string; createdAt: string }[]>([])
  const [recentReviews, setRecentReviews] = useState<UserReview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)
      try {
        const [statsResult, ordersResult, reviewsResult] = await Promise.all([
          apiFetch<UserProfile>("/user/profile"),
          apiFetch<UserOrders>("/user/orders"),
          apiFetch<UserReviews>("/user/reviews"),
        ])
        if (cancelled) return

        setStats({
          totalOrders: statsResult?.totalOrders ?? 0,
          totalSpent: statsResult?.totalSpent ?? 0,
          wishlistCount: statsResult?.wishlistCount ?? 0,
        })
        setRecentOrders((ordersResult?.orders ?? []).slice(0, 5))
        setRecentReviews((reviewsResult?.reviews ?? []).slice(0, 3))
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "We couldn't load your dashboard."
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
  }, [])

  return (
    <UserDashboardGate>
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:pl-8">
          {/* Topbar */}
          <div className="flex items-center justify-between mb-6">
            <span className="uppercase text-sm text-gray-500">
              USER DASHBOARD
            </span>
            <div className="flex items-center gap-3">
              <span className="text-lg font-medium text-[#14301F]">
                Hello, User.
              </span>
            </div>
          </div>

          {/* Two-column layout: sidebar + content */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-[250px_1fr]">
            {/* Left Sidebar */}
            <div className="space-y-3">
              <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                <nav className="space-y-1">
                  <Link
                    href="/dashboard/user"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium"
                  >
                    <span className="size-4 opacity-90">✓</span>
                    <span>Overview</span>
                  </Link>

                  <Link
                    href="/dashboard/user/orders"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    <span className="size-4">⯈</span>
                    <span>My orders</span>
                  </Link>

                  <Link
                    href="/dashboard/user/wishlist"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    <span className="size-4">⯈</span>
                    <span>Wishlist</span>
                  </Link>

                  <Link
                    href="/dashboard/user/reviews"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    <span className="size-4">⯈</span>
                    <span>My reviews</span>
                  </Link>

                  <Link
                    href="/dashboard/user/profile"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    <span className="size-4">⯈</span>
                    <span>Profile</span>
                  </Link>

                  <Link
                    href="/dashboard/user/become-seller"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    <span className="size-4">⯈</span>
                    <span>Become a seller</span>
                  </Link>
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="space-y-6">
              {/* Overview Section */}
              <div>
                <h2 className="text-lg font-semibold text-[#14301F]">
                  Overview
                </h2>

                {isLoading ? (
                  <p
                    role="status"
                    className="mt-2 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-500"
                  >
                    Loading your dashboard…
                  </p>
                ) : null}
                {error ? (
                  <p
                    role="alert"
                    className="mt-2 rounded-lg border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-3 text-sm text-[#8A2F1F]"
                  >
                    {error}
                  </p>
                ) : null}

                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-3">
                  <div
                    className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start">
                      <div
                        className="flex-shrink-0 rounded-md bg-[#EFF6EF] p-2.5"
                      >
                        <Package
                          className="size-4 text-[#059669]"
                        />
                      </div>
                      <div className="ml-3 w-0 flex-1">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          My orders
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {stats.totalOrders}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start">
                      <div
                        className="flex-shrink-0 rounded-md bg-[#EFF6EF] p-2.5"
                      >
                        <Heart
                          className="size-4 text-[#059669]"
                        />
                      </div>
                      <div className="ml-3 w-0 flex-1">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Wishlist
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {stats.wishlistCount}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start">
                      <div
                        className="flex-shrink-0 rounded-md bg-[#EFF6EF] p-2.5"
                      >
                        <Wallet
                          className="size-4 text-[#059669]"
                        />
                      </div>
                      <div className="ml-3 w-0 flex-1">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total spent
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          ৳{formatPrice(stats.totalSpent)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders Section */}
              <div>
                <h2 className="text-lg font-semibold text-[#14301F]">
                  Recent orders
                </h2>

                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                  {recentOrders.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No orders yet. Start browsing listings!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between gap-2 px-2 py-2 border-b border-gray-200 hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex-1 truncate text-sm font-medium text-gray-900">
                              {order.title}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-gray-500">
                              <span>{order.id}</span>
                              <span className="text-[10px]">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className="flex-shrink-0 rounded bg-[#10B981] text-white text-xs font-medium px-2.5 py-0.5"
                            >
                              {order.status}
                            </span>
                          </div>
                          <Link
                            href={`/dashboard/user/orders/${order.id}`}
                            className="text-sm font-medium text-gray-900 hover:underline"
                          >
                            View
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Reviews Section */}
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-[#14301F]">
                    Recent reviews
                  </h2>
                  <Link
                    href="/dashboard/user/reviews"
                    className="text-sm font-medium text-[#31573F] hover:underline"
                  >
                    View all reviews
                  </Link>
                </div>

                <div className="mt-2 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                  {recentReviews.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No reviews yet. Share your experience after receiving an
                      order!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {recentReviews.map((review) => (
                        <article
                          key={review.id}
                          className="rounded-xl border border-[#14301F]/10 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#14301F]">
                              {review.listingTitle}
                            </h3>
                            <span
                              className="text-xs font-medium text-[#8A5B17]"
                              aria-label={`${review.rating} out of 5 stars`}
                            >
                              {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
                              {"☆".repeat(Math.max(0, 5 - review.rating))}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#14301F]/60">
                            Seller: {review.sellerName} ·{" "}
                            {formatDate(review.createdAt)}
                          </p>
                          <p className="mt-2 text-sm leading-6 text-[#14301F]/80">
                            {review.comment}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UserDashboardGate>
  )
}
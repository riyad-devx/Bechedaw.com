"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/server-api"
import LoadingShimmer from "@/components/ui/shimmer-card"
import { UserDashboardGate } from "@/components/user-dashboard-gate"

interface DashboardOrder {
  id: string
  title: string
  amount: number
  paymentStatus: string
  status: string
  createdAt: Date
}

interface DashboardReview {
  id: string
  rating: number
  comment: string
  createdAt: Date
  listingTitle: string
}

interface OrderRecord {
  _id?: string
  listingTitle?: string
  amount?: number
  paymentStatus?: string
  status?: string
  createdAt?: string | Date
}

interface ReviewRecord {
  _id?: string
  rating?: number
  comment?: string
  createdAt?: string | Date
  listingTitle?: string
}

export default function UserDashboardPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    wishlistCount: 0,
  })
  const [recentOrders, setRecentOrders] = useState<DashboardOrder[]>([])
  const [recentReviews, setRecentReviews] = useState<DashboardReview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const [statsResult, ordersResult, reviewsResult] = await Promise.all([
          apiFetch<{ totalOrders: number; totalSpent: number }>("/api/user/profile"),
          apiFetch<{ orders?: OrderRecord[] }>("/api/user/orders"),
          apiFetch<{ reviews?: ReviewRecord[] }>("/api/user/reviews"),
        ])

        const transformedOrders = (ordersResult?.orders || []).map((order) => ({
          id: order._id ?? "",
          title: order.listingTitle || "Untitled",
          amount: order.amount || 0,
          paymentStatus: order.paymentStatus || "pending",
          status: order.status || "pending",
          createdAt: order.createdAt ? new Date(order.createdAt) : new Date(),
        }))

        const transformedReviews = (reviewsResult?.reviews || []).map((review) => ({
          id: review._id ?? "",
          rating: review.rating || 0,
          comment: review.comment || "",
          createdAt: review.createdAt ? new Date(review.createdAt) : new Date(),
          listingTitle: review.listingTitle || "Unknown listing",
        }))

        setStats({
          totalOrders: statsResult?.totalOrders ?? 0,
          totalSpent: statsResult?.totalSpent ?? 0,
          wishlistCount: 0,
        })
        setRecentOrders(transformedOrders)
        setRecentReviews(transformedReviews)
        setIsLoading(false)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your dashboard. Please try again."
        )
        setIsLoading(false)
      }
    }

    load()
  }, [])

  const ordersSection = (
    <div className="space-y-6">
      <h2 className="text-sm font-medium text-[#14301F]/70 mb-4">Recent Orders</h2>

      {recentOrders.length === 0 ? (
        <p className="text-sm text-[#14301F]/70">No orders yet. Start browsing listings!</p>
      ) : (
        <div className="space-y-4">
          {recentOrders.map((order) => (
            <div key={order.id} className="flex items-start gap-3">
              <div className="w-10 h-10 rounded bg-[#14301F]/10 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-[#14301F]">{order.status[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#14301F]">{order.title}</p>
                <p className="text-xs text-[#14301F]/60">{order.paymentStatus} • {order.status}</p>
              </div>
              <div className="w-12 text-right">
                <p className="text-sm font-medium text-[#14301F]">${order.amount}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-sm font-medium text-[#14301F]/70 mb-4">Recent Reviews</h2>

      {recentReviews.length === 0 ? (
        <p className="text-sm text-[#14301F]/70">No reviews yet. Share your experience after delivery!</p>
      ) : (
        <div className="space-y-3">
          {recentReviews.map((review) => (
            <div key={review.id} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="star-rating">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <span
                        key={i}
                        className={`text-[#D4A017] text-xs ${
                          i < review.rating ? "hover:text-[#14301F]" : "hover:text-[#14301F]/50"
                        }`}
                      >★</span>
                    ))}
                </div>
                <p className="text-sm font-medium text-[#14301F] mt-1">{review.listingTitle}</p>
                <p className="text-xs text-[#14301F]/60">{review.createdAt.toLocaleDateString()}</p>
              </div>
              <span className="text-xs text-[#14301F]/60">{review.comment.substring(0, 50)}...</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <UserDashboardGate>
      <div>
        {isLoading && (
          <div className="p-8">
            <div className="flex gap-4">
              <LoadingShimmer className="h-6 w-40" />
              <LoadingShimmer className="h-6 w-60" />
              <LoadingShimmer className="h-6 w-80" />
            </div>
          </div>
        )}

        {error && (
          <div className="p-8">
            <p className="text-sm text-red-600">{error}</p>
            <a href="/dashboard/user" className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]">
              Return to Dashboard
            </a>
          </div>
        )}

        {!isLoading && !error && ordersSection}
      </div>
    </UserDashboardGate>
  )
}

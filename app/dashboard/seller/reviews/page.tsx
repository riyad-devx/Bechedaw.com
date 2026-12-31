"use client"

import { useEffect, useState } from "react"
import { apiFetch, formatDate } from "@/lib/server-api"
import LoadingShimmer from "@/components/ui/shimmer-card"
import { SellerDashboardGate } from "@/components/seller-dashboard-gate"

interface SellerReview {
  id?: string
  _id?: string
  rating: number
  comment: string
  createdAt: string | Date
  listingTitle: string
  buyerName: string
}

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<SellerReview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const result = await apiFetch<{ reviews: SellerReview[] }>("/seller-reviews")
        setReviews(result?.reviews || [])
        setIsLoading(false)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your reviews. Please try again."
        )
        setIsLoading(false)
      }
    }

    load()
  }, [])

  return (
    <SellerDashboardGate>
      {isLoading && (
        <div className="p-8">
          <div className="flex gap-4">
            <LoadingShimmer className="h-6 w-40" />
            <LoadingShimmer className="h-6 w-60" />
          </div>
        </div>
      )}

      {error && (
        <div className="p-8">
          <p className="text-sm text-red-600">{error}</p>
          <a
            href="/dashboard/seller"
            className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
          >
            Return to Seller Dashboard
          </a>
        </div>
      )}

      {!isLoading && !error && (
        <div className="p-6">
          <h1 className="text-2xl font-semibold text-[#14301F] mb-6">Seller Reviews</h1>

          {reviews.length === 0 ? (
            <p className="text-sm text-[#14301F]/70">
              No reviews yet. Customers will leave reviews after purchasing your products.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review._id ?? review.id}
                  className="rounded-xl border border-[#14301F]/10 bg-white p-5"
                >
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

                  <h3 className="text-sm font-medium text-[#14301F] mt-2">
                    {review.listingTitle}
                  </h3>
                  <p className="text-xs text-[#14301F]/60 mt-1">
                    {review.buyerName}
                  </p>
                  <p className="text-sm text-[#14301F] mt-2">{review.comment}</p>
                  <p className="text-xs text-[#14301F]/60">
                    {formatDate(review.createdAt)} • {review.rating}/5 stars
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </SellerDashboardGate>
  )
}
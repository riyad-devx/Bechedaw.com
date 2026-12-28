"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { apiFetch } from "@/lib/server-api"
import { cn } from "@/lib/utils"
import LoadingShimmer from "@/components/ui/shimmer-card"
import { UserDashboardGate } from "@/components/user-dashboard-gate"

interface ListingDetails {
  id: string
  title: string
  description: string
  condition: string
  price: number
  images: string[]
  category: string
}

interface OrderDetails {
  id: string
  status: string
  paymentStatus: string
  amount: number
  createdAt: string | Date
  listing: ListingDetails
  seller: { name: string; email: string }
  buyer: { name: string; email: string }
  shippingAddress: string
}

export default function UserOrderDetailsPage() {
  const params = useParams<{ id: string }>()
  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const result = await apiFetch<{ order: OrderDetails }>(
          `/api/user/orders/${params.id}`
        )
        setOrder(result?.order || null)
        setIsLoading(false)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load order details. Please try again."
        )
        setIsLoading(false)
      }
    }

    load()
  }, [params.id])

  const detailsSection = order ? (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <h1 className="text-2xl font-semibold text-[#14301F] mb-6">Order #{order.id}</h1>

        <div className="rounded-xl border border-[#14301F]/10 bg-white p-6">
          <h2 className="text-xl font-medium text-[#14301F] mb-4">Listing Details</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#14301F]/70">Title</p>
              <p className="font-medium text-[#14301F]">{order.listing.title}</p>
            </div>
            <div>
              <p className="text-sm text-[#14301F]/70">Condition</p>
              <p className="font-medium text-[#14301F]">{order.listing.condition}</p>
            </div>
            <div>
              <p className="text-sm text-[#14301F]/70">Price</p>
              <p className="font-medium text-[#14301F]">${order.listing.price}</p>
            </div>
            <div>
              <p className="text-sm text-[#14301F]/70">Category</p>
              <p className="font-medium text-[#14301F]">{order.listing.category}</p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded bg-[#F7F3EA]">
            <p className="text-sm text-[#14301F]/70">Description</p>
            <p className="mt-1">{order.listing.description}</p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-medium text-[#14301F] mb-4">Order Information</h2>

        <div className="rounded-xl border border-[#14301F]/10 bg-white p-6">
          <p className="text-sm text-[#14301F]/70">Order Status</p>
          <span className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
            order.status === "delivered" ? "bg-[#10B981] text-white" : "bg-[#14301F] text-white",
            order.status === "shipped" ? "bg-[#F59E0B] text-[#14301F]" : ""
          )}>
            {order.status}
          </span>

          <p className="text-sm text-[#14301F]/70 mt-2">Payment Status</p>
          <span className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
            order.paymentStatus === "paid" ? "bg-[#10B981] text-white" : "bg-[#F59E0B] text-[#14301F]",
            order.paymentStatus === "failed" ? "bg-[#EF4444] text-white" : ""
          )}>
            {order.paymentStatus}
          </span>

          <p className="text-sm text-[#14301F]/70 mt-2">Amount</p>
          <p className="font-medium text-[#14301F]">${order.amount}</p>

          <p className="text-sm text-[#14301F]/70 mt-2">Order Date</p>
          <p className="font-medium text-[#14301F]">{new Date(order.createdAt).toLocaleDateString()}</p>

          <p className="text-sm text-[#14301F]/70 mt-2">Shipping Address</p>
          <p className="font-medium text-[#14301F]">{order.shippingAddress}</p>
        </div>
      </div>
    </div>
  ) : null

  if (isLoading) {
    return (
      <div className="p-8">
        <UserDashboardGate>
          <div className="flex gap-4">
            <LoadingShimmer className="h-6 w-40" />
            <LoadingShimmer className="h-6 w-60" />
          </div>
        </UserDashboardGate>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <UserDashboardGate>
          <p className="text-sm text-red-600">{error}</p>
          <Link href="/dashboard/user/orders" className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]">
            Return to Orders
          </Link>
        </UserDashboardGate>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="p-8">
        <UserDashboardGate>
          <p className="text-sm text-red-600">Order not found or you are not authorized to view it.</p>
          <Link href="/dashboard/user/orders" className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]">
            Return to Orders
          </Link>
        </UserDashboardGate>
      </div>
    )
  }

  return (
    <UserDashboardGate>
      <div>{detailsSection}</div>
    </UserDashboardGate>
  )
}

"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/server-api"
import { cn } from "@/lib/utils"
import LoadingShimmer from "@/components/ui/shimmer-card"
import { UserDashboardGate } from "@/components/user-dashboard-gate"

export default function UserBecomeSellerPage() {
  const [user, setUser] = useState<{ role: string; sellerStatus: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [appStatus, setAppStatus] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    businessName: "",
    businessDescription: "",
    nidOrDocument: "",
  })

  useEffect(() => {
    async function checkRole() {
      try {
        const result = await apiFetch<{ role: string; sellerStatus: string | null }>("/api/user/profile")
        setUser({ role: result.role, sellerStatus: result.sellerStatus ?? "" })
        setAppStatus(result.sellerStatus === "pending" ? "pending" : null)
      } catch (err) {
        setError("Could not load user profile")
      }
      setIsLoading(false)
    }

    checkRole()
  }, [])

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      await apiFetch("/api/seller-application", {
        method: "POST",
        body: formData,
      })
      try {
        await apiFetch<{ sellerStatus: string | null }>("/api/user/profile")
        setAppStatus("pending")
        setUser((current) => current ? { ...current, role: "seller", sellerStatus: "pending" } : current)
      } catch {}
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to submit seller application"
      )
    } finally {
      setIsSubmitting(false)
      setFormData({ businessName: "", businessDescription: "", nidOrDocument: "" })
    }
  }

  useEffect(() => {
    if (appStatus) {
      setTimeout(() => { setAppStatus(null) }, 5000)
    }
  }, [appStatus])

  // Build the complete page content
  const pageContent = (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-[#14301F] mb-6">Become a Seller</h1>

      {error && (
        <div className="rounded-lg bg-[#EF4444] p-4 mb-4">
          <p className="text-sm text-white">{error}</p>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        <div>
          <label className="text-sm text-[#14301F]/70 mb-2">Business Name</label>
          <input
            name="businessName"
            value={formData.businessName}
            onChange={handleChange}
            className={cn(
              "rounded border border-[#14301F]/30 px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#14301F] transition-colors bg-white text-sm",
              "text-sm"
            )}
            minLength={2}
            placeholder="Enter your business name"
            required
          />
        </div>

        <div>
          <label className="text-sm text-[#14301F]/70 mb-2">Business Description</label>
          <textarea
            name="businessDescription"
            value={formData.businessDescription}
            onChange={handleChange}
            rows={3}
            className={cn(
              "rounded border border-[#14301F]/30 px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#14301F] transition-colors resize-none bg-white min-h-[80px] text-sm",
              "text-sm"
            )}
            placeholder="Describe your business"
            required
          />
        </div>

        <div>
          <label className="text-sm text-[#14301F]/70 mb-2" htmlFor="seller-nid-document">
            Supporting Document (NID / Business Proof)
          </label>
          <input
            id="seller-nid-document"
            name="nidOrDocument"
            value={formData.nidOrDocument}
            onChange={handleChange}
            className={cn(
              "rounded border border-[#14301F]/30 px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#14301F] transition-colors bg-white text-sm",
            )}
            minLength={3}
            placeholder="Enter NID or business registration reference"
            required
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              "inline-flex items-center rounded-full px-4 py-2 text-sm font-medium",
              isSubmitting ? "opacity-50 cursor-not-available" : "bg-[#14301F] text-[#F7F3EA] hover:bg-[#F2E8D8]"
            )}
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </form>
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

        {user?.role === "seller" && user?.sellerStatus === "approved" && (
          <div className="p-8">
            <div className="rounded-xl border border-green-500 bg-green-50 p-6">
              <h1 className="text-2xl font-bold text-green-600 mb-4">Congratulations!</h1>
              <p className="text-lg text-green-800">
                Your seller application has been approved. You can now access the <a
                  href="/dashboard/seller"
                  className="underline text-[#14301F] font-medium"
                >Seller Dashboard</a>.
              </p>
            </div>
          </div>
        )}

        {appStatus && (
          <div className="p-8">
            <div className="rounded-xl border border-[#14301F]/10 bg-white p-6">
              <h1 className="text-2xl font-semibold text-[#14301F] mb-4">Seller Application Status</h1>
              <p className="text-base text-[#14301F]">
                Your seller application is currently <strong>{appStatus === "pending" ? "Pending" : "Approved"}</strong>. {appStatus === "pending"
                  ? "Admin will review your application and notify you of the decision."
                  : "You can now access the Seller Dashboard."}
                </p>

                {appStatus === "pending" && pageContent}
              </div>
            </div>
          )}

          {!isLoading && !error && user?.sellerStatus === "rejected" && (
          <div className="p-8">
            <div role="alert" className="rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-6 text-sm text-[#8A2F1F]">
              Your previous seller application was rejected. You may submit a new application below.
            </div>
          </div>
        )}

        {!isLoading && !error && !(user?.role === "seller" && user?.sellerStatus === "approved") && appStatus !== "pending" && pageContent}
      </div>
    </UserDashboardGate>
  )
}

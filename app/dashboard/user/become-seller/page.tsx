"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import Link from "next/link"

import LoadingShimmer from "@/components/ui/shimmer-card"
import { useToast } from "@/components/ui/toast"
import { UserDashboardGate } from "@/components/user-dashboard-gate"
import { apiFetch } from "@/lib/server-api"

const inputClass =
  "w-full rounded-xl border border-[#14301F]/15 bg-white px-3.5 py-2.5 text-sm text-[#14301F] outline-none transition focus:border-[#31573F] focus:ring-2 focus:ring-[#31573F]/15"

export default function UserBecomeSellerPage() {
  const { addToast } = useToast()
  const [role, setRole] = useState<string | null>(null)
  const [sellerStatus, setSellerStatus] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    businessName: "",
    businessDescription: "",
    nidOrDocument: "",
  })

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const result = await apiFetch<{
          role?: string
          sellerStatus?: string | null
          businessName?: string
          businessDescription?: string
        }>("/user/profile")
        if (cancelled) return
        setRole(result.role ?? "user")
        setSellerStatus(result.sellerStatus ?? null)
        setFormData({
          businessName: result.businessName ?? "",
          businessDescription: result.businessDescription ?? "",
          nidOrDocument: "",
        })
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Could not load your profile."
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

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      await apiFetch("/seller-application", {
        method: "POST",
        body: {
          businessName: formData.businessName.trim(),
          businessDescription: formData.businessDescription.trim(),
          nidOrDocument: formData.nidOrDocument.trim(),
        },
      })
      setRole("seller")
      setSellerStatus("pending")
      setFormData({ businessName: "", businessDescription: "", nidOrDocument: "" })
      addToast({
        title: "Application submitted",
        description:
          "Your seller application is pending admin review. We'll update your account once it's approved.",
        type: "success",
      })
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to submit seller application."
      setSubmitError(message)
      addToast({
        title: "Application failed",
        description: message,
        type: "error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isApproved = role === "seller" && sellerStatus === "approved"
  const isPending = sellerStatus === "pending"
  const isRejected = sellerStatus === "rejected"
  const canApply = !isApproved && !isPending

  return (
    <UserDashboardGate>
      <div className="mx-auto max-w-2xl space-y-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#14301F]">Become a Seller</h1>
          <p className="mt-1 text-sm text-[#14301F]/65">
            Submit your business details for Admin review. Approved sellers can create
            and manage listings; pending applicants keep buyer access only.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3" role="status" aria-busy="true">
            <LoadingShimmer className="h-10 w-full" />
            <LoadingShimmer className="h-24 w-full" />
          </div>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-[#8A2F1F]/20 bg-white p-6">
            <p className="text-sm text-[#8A2F1F]">{loadError}</p>
            <Link
              href="/dashboard/user"
              className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
            >
              Return to Dashboard
            </Link>
          </div>
        ) : (
          <>
            {isApproved ? (
              <div className="rounded-2xl border border-[#1F4630]/20 bg-[#E9EFDF] p-6">
                <h2 className="text-xl font-semibold text-[#14301F]">
                  Your seller account is approved
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#14301F]/75">
                  You can now create listings and manage sales from the Seller Dashboard.
                </p>
                <Link
                  href="/dashboard/seller"
                  className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#1F4630]"
                >
                  Go to Seller Dashboard
                </Link>
              </div>
            ) : null}

            {isPending ? (
              <div role="status" className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-6">
                <h2 className="text-xl font-semibold text-[#14301F]">
                  Seller Application Status: Pending
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#14301F]/70">
                  Your application is waiting for Admin review. You will gain seller
                  functionality only after approval. Until then, you can keep using
                  buyer features from your User Dashboard.
                </p>
                <Link
                  href="/dashboard/user"
                  className="mt-4 inline-flex rounded-full border border-[#14301F]/15 px-5 py-2.5 text-sm font-semibold text-[#14301F] hover:bg-white"
                >
                  Return to User Dashboard
                </Link>
              </div>
            ) : null}

            {isRejected ? (
              <div role="alert" className="rounded-2xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-5 text-sm leading-relaxed text-[#8A2F1F]">
                Your previous seller application was rejected. You can review your
                details and submit a new application below.
              </div>
            ) : null}

            {canApply ? (
              <div className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-6">
                <h2 className="text-lg font-semibold text-[#14301F]">
                  Seller Application
                </h2>
                {submitError ? (
                  <p role="alert" className="mt-4 rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-3.5 text-sm text-[#8A2F1F]">
                    {submitError}
                  </p>
                ) : null}
                <form onSubmit={onSubmit} className="mt-5 space-y-5">
                  <div>
                    <label htmlFor="seller-application-name" className="mb-1.5 block text-sm font-medium text-[#14301F]">
                      Business Name
                    </label>
                    <input
                      id="seller-application-name"
                      name="businessName"
                      value={formData.businessName}
                      onChange={handleChange}
                      className={inputClass}
                      minLength={2}
                      maxLength={120}
                      placeholder="Enter your business name"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="seller-application-description" className="mb-1.5 block text-sm font-medium text-[#14301F]">
                      Business Description
                    </label>
                    <textarea
                      id="seller-application-description"
                      name="businessDescription"
                      value={formData.businessDescription}
                      onChange={handleChange}
                      rows={4}
                      maxLength={1000}
                      className={inputClass}
                      placeholder="Describe what you plan to sell"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="seller-nid-document" className="mb-1.5 block text-sm font-medium text-[#14301F]">
                      Supporting Document (NID / Business Proof)
                    </label>
                    <input
                      id="seller-nid-document"
                      name="nidOrDocument"
                      value={formData.nidOrDocument}
                      onChange={handleChange}
                      className={inputClass}
                      minLength={3}
                      maxLength={500}
                      placeholder="Enter NID or business registration reference"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center rounded-full bg-[#14301F] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] transition hover:bg-[#1F4630] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? "Submitting…" : "Submit Application"}
                  </button>
                </form>
              </div>
            ) : null}
          </>
        )}
      </div>
    </UserDashboardGate>
  )
}

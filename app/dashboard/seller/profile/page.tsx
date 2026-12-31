"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import Link from "next/link"

import { SellerDashboardGate } from "@/components/seller-dashboard-gate"
import { useToast } from "@/components/ui/toast"
import { useSessionUser } from "@/hooks/use-session-user"
import { apiFetch, type UserProfile } from "@/lib/server-api"

const inputClass =
  "mt-1 block w-full rounded-xl border border-[#14301F]/15 bg-white px-3.5 py-2.5 text-sm text-[#14301F] outline-none transition focus:border-[#31573F] focus:ring-2 focus:ring-[#31573F]/15"

export default function SellerProfilePage() {
  const { addToast } = useToast()
  const user = useSessionUser()
  const userId = user?.id

  const [profile, setProfile] = useState<UserProfile>({
    businessName: "",
    businessDescription: "",
    contactInfo: "",
    image: "",
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) {
      setIsLoading(false)
      return
    }
    let cancelled = false

    async function load() {
      try {
        const result = await apiFetch<UserProfile>("/user/profile")
        if (cancelled) return
        setProfile({
          businessName: result?.businessName ?? "",
          businessDescription: result?.businessDescription ?? "",
          contactInfo: result?.contactInfo ?? "",
          image: result?.image ?? "",
        })
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "We couldn't load your profile."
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
  }, [userId])

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setProfile((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!userId) return
    setIsSaving(true)
    setSaveError(null)
    setSuccessMessage(null)
    try {
      await apiFetch("/user/profile", {
        method: "PATCH",
        body: {
          businessName: profile.businessName ?? "",
          businessDescription: profile.businessDescription ?? "",
          contactInfo: profile.contactInfo ?? "",
          image: profile.image ?? "",
        },
      })
      const result = await apiFetch<UserProfile>("/user/profile")
      setProfile({
        businessName: result?.businessName ?? "",
        businessDescription: result?.businessDescription ?? "",
        contactInfo: result?.contactInfo ?? "",
        image: result?.image ?? "",
      })
      setSuccessMessage("Profile updated successfully.")
      addToast({
        title: "Profile updated",
        description: "Your seller profile has been saved successfully.",
        type: "success",
      })
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update profile. Please try again."
      setSaveError(message)
      addToast({
        title: "Profile update failed",
        description: message,
        type: "error",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <SellerDashboardGate>
      <div className="mx-auto max-w-2xl">
        {!userId ? (
          <div className="p-8 text-sm text-[#14301F]/70">
            Please log in to view your profile.
          </div>
        ) : isLoading ? (
          <div className="p-8 text-sm text-[#14301F]/70">Loading profile…</div>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-[#8A2F1F]/20 bg-white p-6">
            <p className="text-sm text-[#8A2F1F]">{loadError}</p>
            <Link
              href="/dashboard/seller"
              className="mt-4 inline-flex rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]"
            >
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#14301F]/10 bg-white/70 p-6 sm:p-8">
            <h1 className="text-2xl font-semibold text-[#14301F]">Seller Profile</h1>
            <p className="mt-1 text-sm text-[#14301F]/65">
              Manage the business and contact details shown with your seller account.
            </p>

            {successMessage ? (
              <p role="status" className="mt-4 rounded-xl border border-[#1F4630]/20 bg-[#E9EFDF] p-3.5 text-sm text-[#14301F]">
                {successMessage}
              </p>
            ) : null}
            {saveError ? (
              <p role="alert" className="mt-4 rounded-xl border border-[#8A2F1F]/20 bg-[#8A2F1F]/5 p-3.5 text-sm text-[#8A2F1F]">
                {saveError}
              </p>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="seller-business-name" className="block text-sm font-medium text-[#14301F]">
                  Business Name
                </label>
                <input
                  id="seller-business-name"
                  name="businessName"
                  value={profile.businessName ?? ""}
                  onChange={handleChange}
                  maxLength={120}
                  className={inputClass}
                  placeholder="e.g., Riad's Electronics"
                />
              </div>

              <div>
                <label htmlFor="seller-business-description" className="block text-sm font-medium text-[#14301F]">
                  Business Description
                </label>
                <textarea
                  id="seller-business-description"
                  name="businessDescription"
                  value={profile.businessDescription ?? ""}
                  onChange={handleChange}
                  rows={3}
                  maxLength={1000}
                  className={inputClass}
                  placeholder="Describe your business and what you sell..."
                />
              </div>

              <div>
                <label htmlFor="seller-contact-info" className="block text-sm font-medium text-[#14301F]">
                  Contact Info
                </label>
                <input
                  id="seller-contact-info"
                  name="contactInfo"
                  value={profile.contactInfo ?? ""}
                  onChange={handleChange}
                  maxLength={200}
                  className={inputClass}
                  placeholder="Phone or email for customer inquiries"
                />
              </div>

              <div>
                <label htmlFor="seller-profile-image" className="block text-sm font-medium text-[#14301F]">
                  Profile Image URL
                </label>
                <p className="mt-1 text-xs text-[#14301F]/55">
                  Enter a valid http(s) URL for your profile image.
                </p>
                <input
                  id="seller-profile-image"
                  name="image"
                  type="url"
                  value={profile.image ?? ""}
                  onChange={handleChange}
                  maxLength={500}
                  className={inputClass}
                  placeholder="https://example.com/profile.jpg"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="mt-2 w-full rounded-full bg-[#1F4630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1F4630]/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving…" : "Update Profile"}
              </button>
            </form>
          </div>
        )}
      </div>
    </SellerDashboardGate>
  )
}

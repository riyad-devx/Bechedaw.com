"use client"

import { useEffect, useState } from "react"

import { SellerDashboardGate } from "@/components/seller-dashboard-gate"
import { useSessionUser } from "@/hooks/use-session-user"
import {
  apiFetch,
  UserProfile,
} from "@/lib/server-api"
import { cn } from "@/lib/utils"

export default function SellerProfilePage() {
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
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) {
      setIsLoading(false)
      return
    }

    async function load() {
      try {
        const result = await apiFetch<UserProfile>("/api/user/profile")
        if (result) setProfile(result)
        setIsLoading(false)
      } catch (err) {
        if (!userId) return
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't load your profile."
        )
        setIsLoading(false)
      }
    }

    load()

    return () => {}
  }, [userId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return

    try {
      setIsSaving(true)
      setError(null)
      await apiFetch("/api/user/profile", {
        method: "PATCH",
        body: {
          businessName: profile.businessName,
          businessDescription: profile.businessDescription,
          contactInfo: profile.contactInfo,
          image: profile.image,
        },
      })

      // Refresh profile data
      const result = await apiFetch<UserProfile>("/api/user/profile")
      if (result) setProfile(result)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update profile. Please try again."
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (!userId) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">
        Please log in to view your profile.
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <p role="alert" className="text-sm text-[#8A2F1F]">{error}</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <SellerDashboardGate>

        <div className="px-6 py-8 bg-white/60 rounded-2xl border border-[#14301F]/10">
          <h1 className="text-2xl font-semibold text-[#14301F]">
            Profile
          </h1>
          <p className="text-sm text-[#14301F]/70">Manage your seller profile information</p>

          {error && (
            <div role="alert" className="mt-3 p-3 rounded bg-[#FEF3F2] border border-red-500/30 text-red-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Business Name
              </label>
              <input
                value={profile.businessName || ""}
                onChange={(e) =>
                  setProfile({ ...profile, businessName: e.target.value })
                }
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                )}
                placeholder="e.g., Riad's Electronics"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Business Description
              </label>
              <textarea
                value={profile.businessDescription || ""}
                onChange={(e) =>
                  setProfile({ ...profile, businessDescription: e.target.value })
                }
                rows={3}
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors resize-none"
                )}
                placeholder="Describe your business and what you sell..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Contact Info
              </label>
              <input
                value={profile.contactInfo || ""}
                onChange={(e) =>
                  setProfile({ ...profile, contactInfo: e.target.value })
                }
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                )}
                placeholder="Phone or email for customer inquiries"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-2">
                Profile Image URL
              </label>
              <p className="text-xs text-[#14301F]/60 mb-2">
                Enter a URL to your profile image (or leave blank to keep current).
              </p>
              <input
                value={profile.image || ""}
                onChange={(e) =>
                  setProfile({ ...profile, image: e.target.value })
                }
                className={cn(
                  "mt-1 block w-full rounded-md border border-[#14301F]/30 px-3 py-2 bg-white text-sm text-[#14301F] placeholder-[#14301F]/40 focus:border-[#1F4630] focus:outline-none transition-colors"
                )}
                placeholder="https://example.com/profile.jpg"
              />
            </div>

            <button
              type="submit"
              disabled={!profile.businessName}
              className={cn(
                "w-full rounded-md border border-[#1F4630] px-4 py-2 bg-[#1F4630] text-sm font-semibold text-white hover:bg-[#1F4630]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {isSaving ? "Saving..." : "Update Profile"}
            </button>
          </form>
        </div>
      </SellerDashboardGate>
    </div>
  )
}
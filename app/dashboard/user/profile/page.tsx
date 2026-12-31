"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/server-api"
import { cn } from "@/lib/utils"
import LoadingShimmer from "@/components/ui/shimmer-card"
import { UserDashboardGate } from "@/components/user-dashboard-gate"

type ProfileResponse = {
  businessName?: string
  businessDescription?: string
  contactInfo?: string
  image?: string
}

export default function UserProfilePage() {
  const [user, setUser] = useState<ProfileResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    businessName: "",
    businessDescription: "",
    contactInfo: "",
    image: "",
  })
  const { addToast } = useToast()

  useEffect(() => {
    async function load() {
      try {
        const result = await apiFetch<{
          businessName: string
          businessDescription: string
          contactInfo: string
          image: string
        }>("/api/user/profile")
        setUser(result)
        setFormData({
          businessName: result.businessName || "",
          businessDescription: result.businessDescription || "",
          contactInfo: result.contactInfo || "",
          image: result.image || "",
        })
      } catch {
        setError("Could not load profile")
      }
      setIsLoading(false)
    }

    load()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      await apiFetch("/api/user/profile", {
        method: "PATCH",
        body: formData,
      })
      const result = await apiFetch<{
        businessName: string
        businessDescription: string
        contactInfo: string
        image: string
      }>("/api/user/profile")
      setUser(result)
      setFormData({
        businessName: result.businessName || "",
        businessDescription: result.businessDescription || "",
        contactInfo: result.contactInfo || "",
        image: result.image || "",
      })
      addToast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
        type: "success",
        duration: 4000,
      })
    } catch (err: unknown) {
      addToast({
        title: "Update failed",
        description:
          err instanceof Error ? err.message : "Failed to update profile",
        type: "error",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Always render UserDashboardGate with single child
  return (
    <UserDashboardGate>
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

      {!isLoading && !error && user && (
        <div className="p-6">
          <h1 className="text-2xl font-semibold text-[#14301F] mb-6">Profile Management</h1>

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
              <label className="text-sm text-[#14301F]/70 mb-2">Contact Information</label>
              <input
                name="contactInfo"
                value={formData.contactInfo}
                onChange={handleChange}
                className={cn(
                  "rounded border border-[#14301F]/30 px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#14301F] transition-colors bg-white text-sm",
                  "text-sm"
                )}
                placeholder="Phone number or address"
                required
              />
            </div>

            {user.image && (
              <div>
                <label className="text-sm text-[#14301F]/70 mb-2">Profile Image</label>
                <p className="text-xs text-[#14301F]/60">{user.image}</p>
                <p className="text-xs text-[#14301F]/60 mt-1">(Current image)</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className={cn(
                  "inline-flex items-center rounded-full px-4 py-2 text-sm font-medium",
                  isSaving ? "opacity-50 cursor-not-available" : "bg-[#14301F] text-[#F7F3EA] hover:bg-[#F2E8D8]"
                )}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {!user && (
        <div className="p-8">
          <p className="text-sm text-red-600">Profile not found</p>
          <a href="/dashboard/user" className="mt-3 inline-block rounded-full bg-[#14301F] px-5 py-2 text-sm font-semibold text-[#F7F3EA]">
            Return to Dashboard
          </a>
        </div>
      )}
    </UserDashboardGate>
  )
}
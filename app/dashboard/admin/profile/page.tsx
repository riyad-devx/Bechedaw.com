"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import { LoaderCircle, ShieldCheck } from "lucide-react"

import { AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { ProfileImageUpload } from "@/components/auth/profile-image-upload"
import { useToast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"

type ProfileUser = {
  id?: string
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
}

export default function AdminProfilePage() {
  const { addToast } = useToast()
  const { data, isPending, error: sessionError } = authClient.useSession()
  const user = data?.user as ProfileUser | undefined
  const [name, setName] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    setName(user?.name ?? "")
    setImageUrl(user?.image ?? "")
  }, [user?.name, user?.image])

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextName = name.trim()
    if (!nextName) {
      const message = "Enter a name before saving."
      setError(message)
      addToast({ title: "Validation error", description: message, type: "error" })
      return
    }
    if (imageError) {
      setError(imageError)
      addToast({ title: "Image error", description: imageError, type: "error" })
      return
    }
    setIsSaving(true)
    setError(null)
    setSuccess(null)
    try {
      let nextImage = imageUrl
      if (imageFile) {
        const body = new FormData()
        body.append("file", imageFile)
        const response = await fetch("/api/upload/profile-image", {
          method: "POST",
          body,
          credentials: "include",
        })
        const payload = (await response.json().catch(() => null)) as
          | { url?: unknown; error?: unknown }
          | null
        if (!response.ok || typeof payload?.url !== "string") {
          throw new Error(typeof payload?.error === "string" ? payload.error : "Profile image upload failed.")
        }
        nextImage = payload.url
      }

      const result = await authClient.updateUser({ name: nextName, image: nextImage || null })
      if (result.error) throw new Error(result.error.message || "Profile update failed.")
      setImageUrl(nextImage)
      setImageFile(null)
      setSuccess("Profile details saved.")
      addToast({
        title: "Profile updated",
        description: "Your admin profile has been saved successfully.",
        type: "success",
      })
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Profile update failed."
      setError(message)
      addToast({
        title: "Profile update failed",
        description: message,
        type: "error",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isPending) {
    return <div role="status" className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-8 text-sm text-[#14301F]/70">Loading your admin profile…</div>
  }  if (sessionError || !user) {
    return <AdminNotice tone="error">{sessionError?.message || "Your authenticated profile could not be loaded."}</AdminNotice>
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Admin profile" description="Review your signed-in account details and update the profile fields available to this account." />
      {success ? <AdminNotice tone="success">{success}</AdminNotice> : null}
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}

      <section className="overflow-hidden rounded-3xl border border-[#14301F]/10 bg-white/70">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#14301F]/10 bg-[#14301F]/[0.025] p-5 sm:p-7">
          <div className="relative size-16 overflow-hidden rounded-2xl border border-[#14301F]/10 bg-[#E8EBDD]">
            {imageUrl ? <Image src={imageUrl} alt="Current admin profile" fill sizes="64px" className="object-cover" unoptimized /> : <div className="flex size-full items-center justify-center text-xl font-semibold text-[#14301F]">{(name || user.email || "A").slice(0, 1).toUpperCase()}</div>}
          </div>
          <div className="min-w-0">
            <p className="break-words text-lg font-semibold text-[#14301F]">{user.name || "Admin"}</p>
            <p className="mt-1 break-all text-sm text-[#14301F]/65">{user.email || "Email unavailable"}</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#31573F]/20 bg-[#31573F]/5 px-3 py-1.5 text-xs font-semibold text-[#14301F]"><ShieldCheck aria-hidden className="size-4" />{user.role || "admin"}</span>
        </div>

        <form onSubmit={(event) => void handleSave(event)} className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.8fr)]">
          <div className="space-y-5">
            <label className="block">
              <span className="text-sm font-semibold text-[#14301F]">Name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} className="mt-2 h-11 w-full rounded-xl border border-[#14301F]/15 bg-white px-3.5 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15" />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-[#14301F]">Email</span>
              <input value={user.email ?? ""} readOnly aria-readonly="true" className="mt-2 h-11 w-full cursor-not-allowed rounded-xl border border-[#14301F]/10 bg-[#14301F]/[0.035] px-3.5 text-sm text-[#14301F]/70" />
              <span className="mt-1.5 block text-xs leading-5 text-[#14301F]/55">Email changes are not enabled in the current account settings.</span>
            </label>
            <button type="submit" disabled={isSaving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#14301F] px-5 text-sm font-semibold text-[#F7F3EA] transition-colors hover:bg-[#1F4630] disabled:cursor-not-allowed disabled:opacity-60">
              {isSaving ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
              {isSaving ? "Saving profile…" : "Save profile"}
            </button>
          </div>
          <div className="rounded-2xl border border-[#14301F]/10 bg-white/65 p-4 sm:p-5">
            <ProfileImageUpload
              id="admin-profile-image"
              file={imageFile}
              onFileChange={setImageFile}
              error={imageError}
              onErrorChange={setImageError}
              disabled={isSaving}
            />
            <p className="mt-3 text-xs leading-5 text-[#14301F]/55">The selected image is uploaded through the existing authenticated profile-image route when you save.</p>
          </div>
        </form>
      </section>
    </div>
  )
}

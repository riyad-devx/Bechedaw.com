"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { authClient } from "@/lib/auth-client"

export default function DashboardRedirectPage() {
  const router = useRouter()
  const { data, isPending, error } = authClient.useSession()

  useEffect(() => {
    if (isPending) return
    if (error || !data?.user) {
      router.replace("/login")
      return
    }

    const user = data.user as { role?: string | null; sellerStatus?: string | null }
    if (user.role === "admin") {
      router.replace("/dashboard/admin")
    } else if (user.role === "seller") {
      router.replace("/dashboard/seller")
    } else {
      router.replace("/dashboard/user")
    }
  }, [data, error, isPending, router])

  return (
    <div className="p-8 text-sm text-[#14301F]/70" role="status">
      Redirecting to your dashboard…
    </div>
  )
}

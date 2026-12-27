"use client"

import { authClient } from "@/lib/auth-client"

export type SessionUser = {
  id?: string
  role?: string | null
  sellerStatus?: string | null
  name?: string | null
  email?: string | null
  image?: string | null
}

export function useSessionUser(): SessionUser | undefined {
  const { data } = authClient.useSession()
  const user = data?.user as SessionUser | undefined
  return user
}

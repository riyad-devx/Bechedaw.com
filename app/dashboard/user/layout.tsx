import type { ReactNode } from "react"

import { UserDashboardGate } from "@/components/user-dashboard-gate"

export default function UserDashboardLayout({ children }: { children: ReactNode }) {
  return <UserDashboardGate>{children}</UserDashboardGate>
}
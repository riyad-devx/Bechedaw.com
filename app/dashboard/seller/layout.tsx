import type { ReactNode } from "react"

import { SellerDashboardShell } from "@/components/seller-dashboard-shell"

export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return <SellerDashboardShell>{children}</SellerDashboardShell>
}

"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ClipboardList,
  CreditCard,
  FileCheck2,
  FolderTree,
  LayoutDashboard,
  BarChart3,
  Package,
  Star,
  Users,
  UserRound,
} from "lucide-react"

import { AdminDashboardGate } from "@/components/admin-dashboard-gate"
import { cn } from "@/lib/utils"

const ADMIN_NAV = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Seller Applications", href: "/dashboard/admin/applications", icon: FileCheck2 },
  { label: "Listings", href: "/dashboard/admin/listings", icon: Package },
  { label: "Categories", href: "/dashboard/admin/categories", icon: FolderTree },
  { label: "Orders", href: "/dashboard/admin/orders", icon: ClipboardList },
  { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
  { label: "Reports", href: "/dashboard/admin/reports", icon: BarChart3 },
  { label: "Profile", href: "/dashboard/admin/profile", icon: UserRound },
] as const

function isActiveNav(pathname: string, href: string) {
  if (href === "/dashboard/admin") {
    return pathname === href
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/dashboard/admin"

  return (
    <AdminDashboardGate>
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav
            aria-label="Admin dashboard"
            className="flex gap-1 overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60 p-2 lg:flex-col lg:overflow-visible"
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon
              const active = isActiveNav(pathname, item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                    active
                      ? "bg-[#14301F] text-[#F7F3EA]"
                      : "text-[#14301F]/75 hover:bg-[#14301F]/5 hover:text-[#14301F]"
                  )}
                >
                  <Icon aria-hidden className="size-4 shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </AdminDashboardGate>
  )
}

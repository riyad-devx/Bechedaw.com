"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Star,
  TrendingUp,
} from "lucide-react"

import { SellerDashboardGate } from "@/components/seller-dashboard-gate"
import { cn } from "@/lib/utils"

const SELLER_NAV = [
  { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
  { label: "Create Listing", href: "/dashboard/seller/create-listing", icon: Package },
  { label: "My Listings", href: "/dashboard/seller/my-listings", icon: Package },
  { label: "My Sales", href: "/dashboard/seller/my-sales", icon: TrendingUp },
  { label: "My Purchases", href: "/dashboard/seller/my-purchases", icon: ShoppingBag },
  { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
  { label: "Profile", href: "/dashboard/seller/profile", icon: Settings },
] as const

function isActiveNav(pathname: string, href: string) {
  if (href === "/dashboard/seller") {
    return pathname === href
  }
  if (href === "/dashboard/seller/my-listings") {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      pathname.startsWith("/dashboard/seller/edit-listing")
    )
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SellerDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/dashboard/seller"

  return (
    <SellerDashboardGate>
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav
            aria-label="Seller dashboard"
            className="flex gap-1 overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60 p-2 lg:flex-col lg:overflow-visible"
          >
            {SELLER_NAV.map((item) => {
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
    </SellerDashboardGate>
  )
}

"use client"

import { useEffect, useId, useRef, useState } from "react"
import type { FormEvent } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react"

import { LogoMark } from "@/components/logo-mark"
import { useToast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const

// Placeholder destinations until the matching pages are implemented.
const LOGIN_HREF = "/login"
const REGISTER_HREF = "/register"
const BROWSE_HREF = "/browse"
const ORDERS_HREF = "/dashboard/user/orders"

type NavbarUser = {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
  sellerStatus?: string | null
}

const focusRingClass =
  "focus-visible:ring-2 focus-visible:ring-[#31573F]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F3EA] focus-visible:outline-none"

const menuItemClass =
  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#14301F]/80 transition-colors hover:bg-[#14301F]/6 hover:text-[#14301F] focus-visible:bg-[#14301F]/6 focus-visible:ring-2 focus-visible:ring-[#31573F]/25 focus-visible:outline-none"

const menuIconClass = "size-4 shrink-0 text-[#31573F]"

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function getInitials(name?: string | null) {
  if (!name) return "U"
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function getRoleDetails(user: NavbarUser | undefined) {
  const role = user?.role?.toLowerCase()

  if (role === "admin") {
    return {
      isAdmin: true,
      isSeller: false,
      dashboardHref: "/dashboard/admin",
      dashboardLabel: "Admin Dashboard",
      profileHref: "/dashboard/admin/profile",
    }
  }

  if (role === "seller") {
    return {
      isAdmin: false,
      isSeller: user?.sellerStatus === "approved",
      dashboardHref: "/dashboard/seller",
      dashboardLabel:
        user?.sellerStatus === "approved"
          ? "Seller Dashboard"
          : "Seller Dashboard (Pending)",
      profileHref:
        user?.sellerStatus === "approved"
          ? "/dashboard/seller/profile"
          : "/dashboard/seller",
    }
  }

  return {
    isAdmin: false,
    isSeller: false,
    dashboardHref: "/dashboard/user",
    dashboardLabel: "User Dashboard",
    profileHref: "/dashboard/user/profile",
  }
}

function UserAvatar({
  user,
  className,
}: {
  user: NavbarUser
  className?: string
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = Boolean(user.image) && !imageFailed

  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-gray-100 text-xs font-semibold text-[#14301F]",
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image ?? ""}
          alt=""
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden>{getInitials(user.name)}</span>
      )}
    </span>
  )
}

function SearchForm({
  className,
  onSubmitted,
}: {
  className?: string
  onSubmitted?: () => void
}) {
  const router = useRouter()
  const inputId = useId()
  const [query, setQuery] = useState("")

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = query.trim()
    router.push(
      trimmed
        ? `${BROWSE_HREF}?search=${encodeURIComponent(trimmed)}`
        : BROWSE_HREF
    )
    onSubmitted?.()
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative", className)}
    >
      <label htmlFor={inputId} className="sr-only">
        Search listings
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#14301F]/45"
      />
      <input
        id={inputId}
        type="search"
        name="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search pre-owned goods..."
        autoComplete="off"
        className="h-10 w-full rounded-full border border-[#14301F]/12 bg-white/65 pr-10 pl-9 text-sm text-[#14301F] transition-colors outline-none placeholder:text-[#14301F]/45 focus:border-[#31573F]/45 focus:bg-white focus-visible:ring-2 focus-visible:ring-[#31573F]/15"
      />
      <button
        type="submit"
        aria-label="Search listings"
        className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-full text-[#14301F]/55 transition-colors hover:bg-[#14301F]/8 hover:text-[#14301F] focus-visible:ring-2 focus-visible:ring-[#31573F]/30 focus-visible:outline-none"
      >
        <ArrowRight aria-hidden className="size-4" />
      </button>
    </form>
  )
}

function AccountMenuLinks({
  dashboardHref,
  dashboardLabel,
  profileHref,
  isAdmin,
  isSeller,
  isSigningOut,
  onNavigate,
  onSignOut,
}: {
  dashboardHref: string
  dashboardLabel: string
  profileHref: string
  isAdmin: boolean
  isSeller: boolean
  isSigningOut: boolean
  onNavigate: () => void
  onSignOut: () => void
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <Link href={dashboardHref} onClick={onNavigate} className={menuItemClass}>
        <LayoutDashboard aria-hidden className={menuIconClass} />
        {dashboardLabel}
      </Link>
      {isSeller ? (
        <>
          <Link
            href="/dashboard/seller/my-listings"
            onClick={onNavigate}
            className={menuItemClass}
          >
            <Package aria-hidden className={menuIconClass} />
            My Listings
          </Link>
          <Link
            href="/dashboard/seller/my-sales"
            onClick={onNavigate}
            className={menuItemClass}
          >
            <ShoppingBag aria-hidden className={menuIconClass} />
            My Sales
          </Link>
          <Link
            href="/dashboard/seller/my-purchases"
            onClick={onNavigate}
            className={menuItemClass}
          >
            <ShoppingBag aria-hidden className={menuIconClass} />
            My Purchases
          </Link>
        </>
      ) : !isAdmin ? (
        <Link href={ORDERS_HREF} onClick={onNavigate} className={menuItemClass}>
          <ShoppingBag aria-hidden className={menuIconClass} />
          My Orders
        </Link>
      ) : null}
      <Link
        href={profileHref}
        onClick={onNavigate}
        className={menuItemClass}
      >
        <Settings aria-hidden className={menuIconClass} />
        Profile Settings
      </Link>
      <div className="my-1.5 h-px bg-[#14301F]/8" />
      <button
        type="button"
        onClick={onSignOut}
        disabled={isSigningOut}
        className={cn(
          menuItemClass,
          "text-[#8A3A2A] hover:bg-[#8A3A2A]/8 hover:text-[#8A3A2A] disabled:opacity-60"
        )}
      >
        <LogOut aria-hidden className="size-4 shrink-0" />
        {isSigningOut ? "Signing out..." : "Logout"}
      </button>
    </div>
  )
}

function AccountIdentity({ user }: { user: NavbarUser }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar user={user} className="size-9" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#14301F]">
          {user.name || "Account"}
        </p>
        {user.email ? (
          <p className="truncate text-xs text-[#14301F]/60">{user.email}</p>
        ) : null}
      </div>
    </div>
  )
}

function ProfileMenu({
  user,
  dashboardHref,
  dashboardLabel,
  profileHref,
  isAdmin,
  isSeller,
  isSigningOut,
  onSignOut,
}: {
  user: NavbarUser
  dashboardHref: string
  dashboardLabel: string
  profileHref: string
  isAdmin: boolean
  isSeller: boolean
  isSigningOut: boolean
  onSignOut: () => void
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && !containerRef.current?.contains(target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative hidden lg:block">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="profile-menu"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex h-10 items-center gap-2 rounded-full border border-[#14301F]/12 bg-white/65 py-1 pr-2.5 pl-1 text-left transition-colors hover:bg-white",
          focusRingClass
        )}
      >
        <UserAvatar user={user} />
        <span className="hidden max-w-28 truncate text-sm font-medium xl:block">
          {user.name || "Account"}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-4 text-[#14301F]/55 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
        <span className="sr-only">Open account menu</span>
      </button>

      {open ? (
        <div
          id="profile-menu"
          className="absolute top-[calc(100%+0.6rem)] right-0 w-64 animate-in rounded-2xl border border-[#14301F]/10 bg-white p-2 shadow-[0_28px_60px_-24px_rgba(20,48,31,0.45)] duration-150 fade-in-0 slide-in-from-top-2 motion-reduce:animate-none"
        >
          <div className="mb-1.5 rounded-xl bg-[#14301F]/4 px-3 py-2.5">
            <AccountIdentity user={user} />
          </div>
          <AccountMenuLinks
            dashboardHref={dashboardHref}
            dashboardLabel={dashboardLabel}
            profileHref={profileHref}
            isAdmin={isAdmin}
            isSeller={isSeller}
            isSigningOut={isSigningOut}
            onNavigate={() => setOpen(false)}
            onSignOut={onSignOut}
          />
        </div>
      ) : null}
    </div>
  )
}

export function Navbar() {
  const pathname = usePathname() ?? "/"
  const router = useRouter()
  const { addToast } = useToast()
  const {
    data: sessionData,
    isPending,
    error: sessionError,
  } = authClient.useSession()
  const user = sessionData?.user as NavbarUser | undefined
  const showAuthSkeleton = isPending && !sessionError && !user
  const { isAdmin, isSeller, dashboardHref, dashboardLabel, profileHref } = getRoleDetails(user)

  const [mobileOpen, setMobileOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null)

  // Close the mobile panel when the viewport becomes desktop-sized.
  useEffect(() => {
    if (!mobileOpen) return

    const mediaQuery = window.matchMedia("(min-width: 1024px)")
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [mobileOpen])

  // Escape closes the mobile panel.
  useEffect(() => {
    if (!mobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setMobileOpen(false)
      mobileTriggerRef.current?.focus()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen])

  const closeMobileMenu = () => setMobileOpen(false)

  const handleSignOut = async () => {
    if (isSigningOut) return
    setIsSigningOut(true)

    try {
      const result = await authClient.signOut()
      if (result && "error" in result && result.error) {
        addToast({
          title: "Logout failed",
          description: "We couldn't log you out. Please try again.",
          type: "error",
        })
      } else {
        addToast({
          title: "Logged out",
          description: "You have been logged out successfully.",
          type: "success",
        })
      }
      setMobileOpen(false)
      router.push("/")
      router.refresh()
    } catch {
      addToast({
        title: "Logout failed",
        description: "We couldn't log you out. Please try again.",
        type: "error",
      })
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#14301F]/10 bg-white/95 text-[#14301F] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-4 lg:px-8">
          <Link
            href="/"
            onClick={closeMobileMenu}
            aria-label="Bechedaw.com home"
            className={cn(
              "group flex shrink-0 items-center gap-2.5 rounded-xl",
              focusRingClass
            )}
          >
            <LogoMark className="size-9 shadow-[0_10px_24px_-12px_rgba(20,128,112,0.8)] transition-transform duration-300 group-hover:-rotate-6" />
            <span className="text-lg font-semibold tracking-tight">
              Bechedaw<span className="text-[#31573F]">.com</span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isActivePath(pathname, link.href)

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#31573F]/35 focus-visible:outline-none",
                    active
                      ? "bg-[#14301F]/8 text-[#14301F]"
                      : "text-[#14301F]/65 hover:bg-[#14301F]/5 hover:text-[#14301F]"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <SearchForm className="hidden w-44 xl:block 2xl:w-52" />

            {showAuthSkeleton ? (
              <div aria-hidden className="hidden items-center gap-2 lg:flex">
                <span className="h-10 w-16 animate-pulse rounded-full bg-[#14301F]/8" />
                <span className="h-10 w-24 animate-pulse rounded-full bg-[#14301F]/8" />
              </div>
            ) : user ? (
              <ProfileMenu
                user={user}
                dashboardHref={dashboardHref}
                dashboardLabel={dashboardLabel}
                profileHref={profileHref}
                isAdmin={isAdmin}
                isSeller={isSeller}
                isSigningOut={isSigningOut}
                onSignOut={handleSignOut}
              />
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  href={LOGIN_HREF}
                  className={cn(
                    "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-[#14301F] transition-colors hover:bg-[#14301F]/6",
                    focusRingClass
                  )}
                >
                  Login
                </Link>
                <Link
                  href={REGISTER_HREF}
                  className={cn(
                    "inline-flex h-10 items-center rounded-full bg-[#14301F] px-5 text-sm font-semibold text-[#F7F3EA] shadow-[0_14px_26px_-16px_rgba(20,48,31,0.85)] transition-all hover:-translate-y-0.5 hover:bg-[#1F4630]",
                    focusRingClass
                  )}
                >
                  Register
                </Link>
              </div>
            )}

            <button
              ref={mobileTriggerRef}
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen((open) => !open)}
              className={cn(
                "grid size-10 place-items-center rounded-full border border-[#14301F]/12 bg-white/65 text-[#14301F] transition-colors hover:bg-white lg:hidden",
                focusRingClass
              )}
            >
              {mobileOpen ? (
                <X aria-hidden className="size-5" />
              ) : (
                <Menu aria-hidden className="size-5" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div
            id="mobile-menu"
            className="absolute inset-x-0 top-full z-10 max-h-[calc(100dvh-4rem)] animate-in overflow-y-auto overscroll-contain border-b border-[#14301F]/10 bg-white shadow-[0_28px_50px_-24px_rgba(20,48,31,0.45)] duration-200 fade-in-0 slide-in-from-top-2 motion-reduce:animate-none lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
              <SearchForm onSubmitted={closeMobileMenu} />

              <nav
                aria-label="Mobile primary"
                className="flex flex-col gap-0.5"
              >
                {NAV_LINKS.map((link) => {
                  const active = isActivePath(pathname, link.href)

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeMobileMenu}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-[#14301F]/8 text-[#14301F]"
                          : "text-[#14301F]/75 hover:bg-[#14301F]/5 hover:text-[#14301F]"
                      )}
                    >
                      {link.label}
                      {active ? (
                        <span
                          aria-hidden
                          className="size-1.5 rounded-full bg-[#31573F]"
                        />
                      ) : null}
                    </Link>
                  )
                })}
              </nav>

              <div className="h-px bg-[#14301F]/8" />

              {showAuthSkeleton ? (
                <div aria-hidden className="grid grid-cols-2 gap-2.5">
                  <span className="h-11 animate-pulse rounded-full bg-[#14301F]/8" />
                  <span className="h-11 animate-pulse rounded-full bg-[#14301F]/8" />
                </div>
              ) : user ? (
                <div className="flex flex-col gap-1">
                  <div className="mb-2 rounded-2xl bg-[#14301F]/4 px-3 py-3">
                    <AccountIdentity user={user} />
                  </div>
                  <AccountMenuLinks
                    dashboardHref={dashboardHref}
                    dashboardLabel={dashboardLabel}
                    profileHref={profileHref}
                    isAdmin={isAdmin}
                    isSeller={isSeller}
                    isSigningOut={isSigningOut}
                    onNavigate={closeMobileMenu}
                    onSignOut={handleSignOut}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={LOGIN_HREF}
                    onClick={closeMobileMenu}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-[#14301F]/15 bg-white/65 px-4 text-sm font-semibold text-[#14301F] transition-colors hover:bg-white"
                  >
                    Login
                  </Link>
                  <Link
                    href={REGISTER_HREF}
                    onClick={closeMobileMenu}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-[#14301F] px-4 text-sm font-semibold text-[#F7F3EA] transition-colors hover:bg-[#1F4630]"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>

      {mobileOpen ? (
        <div
          aria-hidden
          onClick={closeMobileMenu}
          className="fixed inset-0 top-16 z-40 bg-[#14301F]/15 lg:hidden"
        />
      ) : null}
    </>
  )
}

import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"

import { LogoMark } from "@/components/logo-mark"
import { NewsletterForm } from "@/components/newsletter-form"
import { cn } from "@/lib/utils"

type FooterLink = {
  label: string
  href: string
}

const QUICK_LINKS: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

// "My Orders" and "My Listings" need an account, so they point to the public
// auth entry instead of exposing private dashboard URLs in the public footer.
const BUYER_SELLER_LINKS: FooterLink[] = [
  { label: "How It Works", href: "/about" },
  { label: "Become a Seller", href: "/register" },
  { label: "My Orders", href: "/login" },
  { label: "My Listings", href: "/login" },
  { label: "Help & Support", href: "/contact" },
]

const IMPORTANT_LINKS: FooterLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "FAQs", href: "/faq" },
]

// No verified email, phone or street address exists in the project yet, so
// those values stay as honest placeholders instead of invented details.
const CONTACT_ITEMS = [
  { label: "Email", value: "Coming soon", icon: Mail },
  { label: "Phone", value: "Coming soon", icon: Phone },
  { label: "Location", value: "Bangladesh", icon: MapPin },
] as const

const sectionPaddingClass = "px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20"

const columnHeadingClass =
  "text-[11px] font-semibold tracking-[0.2em] text-[#31573F] uppercase"

const footerLinkClass =
  "inline-flex items-center rounded-md text-sm text-[#14301F]/75 transition-colors hover:text-[#14301F] hover:underline hover:decoration-[#31573F]/40 hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-[#31573F]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCE5D0] focus-visible:outline-none"

const focusRingClass =
  "focus-visible:ring-2 focus-visible:ring-[#31573F]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCE5D0] focus-visible:outline-none"

const legalLinkClass =
  "rounded-md transition-colors hover:text-[#14301F] hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-[#31573F]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCE5D0] focus-visible:outline-none"

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  )
}

// No verified social profiles exist for the project yet, so the icons are
// rendered as accessible, non-functional placeholders.
const SOCIAL_PLACEHOLDERS = [
  { label: "Facebook", Icon: FacebookIcon },
  { label: "Instagram", Icon: InstagramIcon },
  { label: "X", Icon: XIcon },
] as const

function FooterLinkColumn({
  id,
  title,
  links,
}: {
  id: string
  title: string
  links: FooterLink[]
}) {
  return (
    <nav aria-labelledby={id} className="min-w-0">
      <h3 id={id} className={columnHeadingClass}>
        {title}
      </h3>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className={footerLinkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="relative isolate w-full overflow-hidden border-t border-[#14301F]/10 bg-[#DCE5D0] text-[#14301F]">
      {/* Decorative backdrop shared by the whole footer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-28 -right-24 size-80 rounded-full bg-[#F7F3EA]/55 sm:size-[30rem] lg:-top-40 lg:-right-32" />
        <div className="absolute top-[28%] -left-36 size-80 rounded-full bg-[#C9D8B6]/55 sm:size-[26rem] lg:top-[24%]" />
        <div className="absolute top-[7%] right-[24%] hidden size-[34rem] rounded-full border border-[#14301F]/6 lg:block" />
        <div className="absolute right-[4%] -bottom-56 size-[26rem] rounded-full bg-[#C9D8B6]/40 sm:size-[34rem]" />
        <div className="absolute -bottom-44 left-[12%] hidden size-[24rem] rounded-full bg-[#F7F3EA]/25 sm:block" />
      </div>

      {/* Newsletter */}
      <section
        aria-labelledby="newsletter-heading"
        className={cn(
          "relative w-full pt-12 pb-10 sm:pt-16 sm:pb-12 lg:pt-20 lg:pb-14",
          sectionPaddingClass
        )}
      >
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 xl:gap-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/10 bg-[#F7F3EA]/70 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#31573F] uppercase backdrop-blur-sm">
              <Mail aria-hidden className="size-3.5" />
              Newsletter
            </span>
            <h2
              id="newsletter-heading"
              className="mt-5 max-w-[16ch] [font-family:var(--font-display)] text-[2.35rem] leading-[1.03] tracking-[-0.01em] text-balance text-[#14301F] sm:text-5xl lg:text-[3.5rem]"
            >
              Stay Connected with{" "}
              <span className="text-[#31573F] italic">Bechedaw</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#14301F]/75 sm:text-base">
              Get the latest updates, discover interesting finds and never miss
              great deals from our community.
            </p>
          </div>

          <div className="w-full lg:max-w-xl lg:justify-self-end">
            <NewsletterForm />
          </div>
        </div>
      </section>

      {/* Hairline divider shared across the footer width */}
      <div className={cn("relative w-full", sectionPaddingClass)}>
        <div className="h-px w-full bg-[#14301F]/10" />
      </div>

      {/* Main footer */}
      <div
        className={cn(
          "relative w-full pt-10 pb-10 sm:pt-12 lg:pt-14 lg:pb-14",
          sectionPaddingClass
        )}
      >
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-12 xl:gap-x-8 2xl:gap-x-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link
              href="/"
              aria-label="Bechedaw.com home"
              className={cn(
                "group inline-flex items-center gap-2.5 rounded-xl",
                focusRingClass
              )}
            >
              <LogoMark className="size-10 shadow-[0_12px_26px_-14px_rgba(20,128,112,0.85)] transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:rotate-0" />
              <span className="text-xl font-semibold tracking-tight text-[#14301F]">
                Bechedaw<span className="text-[#31573F]">.com</span>
              </span>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#14301F]/75">
              Bechedaw.com is a community marketplace where people can buy and
              sell quality pre-owned goods easily, safely and smartly.
            </p>

            <ul
              aria-label="Social media — links coming soon"
              className="mt-6 flex items-center gap-2.5"
            >
              {SOCIAL_PLACEHOLDERS.map(({ label, Icon }) => (
                <li key={label}>
                  <span
                    role="img"
                    aria-label={`${label} — link coming soon`}
                    title={`${label} — coming soon`}
                    className="grid size-11 place-items-center rounded-full border border-[#14301F]/10 bg-[#F7F3EA]/75 text-[#14301F]/75 shadow-[0_12px_24px_-18px_rgba(20,48,31,0.55)] backdrop-blur-sm transition-colors duration-300 hover:border-[#14301F] hover:bg-[#14301F] hover:text-[#F7F3EA]"
                  >
                    <Icon className="size-4.5" />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <FooterLinkColumn
              id="footer-quick-links"
              title="Quick Links"
              links={QUICK_LINKS}
            />
          </div>

          <div className="lg:col-span-2">
            <FooterLinkColumn
              id="footer-buyer-seller"
              title="Buyer & Seller"
              links={BUYER_SELLER_LINKS}
            />
          </div>

          <div className="lg:col-span-2">
            <FooterLinkColumn
              id="footer-important-links"
              title="Important Links"
              links={IMPORTANT_LINKS}
            />
          </div>

          {/* Contact */}
          <div className="min-w-0 lg:col-span-2">
            <h3 id="footer-contact" className={columnHeadingClass}>
              Contact
            </h3>
            <dl aria-labelledby="footer-contact" className="mt-5 space-y-4">
              {CONTACT_ITEMS.map((item) => {
                const Icon = item.icon

                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border border-[#14301F]/8 bg-[#F7F3EA]/70 text-[#31573F]"
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-semibold tracking-[0.16em] text-[#14301F]/60 uppercase">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-[#14301F]/85">
                        {item.value}
                      </dd>
                    </div>
                  </div>
                )
              })}
            </dl>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="relative w-full border-t border-[#14301F]/10 bg-[#F7F3EA]/30">
        <div
          className={cn(
            "flex w-full flex-col items-center justify-between gap-3 py-6 text-center text-xs text-[#14301F]/70 sm:flex-row sm:text-left",
            sectionPaddingClass
          )}
        >
          <p>© {currentYear} Bechedaw.com. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <li>
                <Link href="/terms" className={legalLinkClass}>
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className={legalLinkClass}>
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}

import { cn } from "@/lib/utils"

type LogoMarkProps = {
  className?: string
  iconClassName?: string
}

/**
 * Bechedaw.com brand mark: a teal circular badge with a white storefront
 * icon (trapezoid canopy, shop body and an arched doorway).
 */
export function LogoMark({ className, iconClassName }: LogoMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-[#1B8373] text-white ring-1 ring-inset ring-white/15",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={cn("size-[64%]", iconClassName)}
      >
        <path d="M6.2 4h11.6c.7 0 1.3.44 1.52 1.1L21 9H3l1.68-3.9C4.9 4.44 5.5 4 6.2 4Z" />
        <path d="M4.7 9v8.2A2.3 2.3 0 0 0 7 19.5h10a2.3 2.3 0 0 0 2.3-2.3V9" />
        <path d="M9.6 19.5v-3.8a2.4 2.4 0 0 1 4.8 0v3.8" />
      </svg>
    </span>
  )
}

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, BadgeCheck, Leaf } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const HERO_IMAGES = {
  sofa: {
    src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
    alt: "A deep green velvet sofa in a bright room",
  },
  sneaker: {
    src: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    alt: "A tan suede sneaker resting on warm fabric",
  },
  watch: {
    src: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    alt: "A minimal white smartwatch with a pale strap",
  },
} as const

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-white text-[#14301F]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-9rem] -left-40 size-[30rem] rounded-full bg-[#E7EEDC]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-28 bottom-[-10rem] size-[26rem] rounded-full bg-[#EFE7D8]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#14301F]/5"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 py-14 sm:py-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:py-24 xl:gap-16">
          <div className="flex animate-in flex-col items-start duration-700 ease-out fade-in-0 slide-in-from-bottom-4 motion-reduce:animate-none">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/10 bg-[#E9EFDF] px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#14301F] sm:text-xs">
              <Leaf aria-hidden className="size-3.5 text-[#31573F]" />
              BANGLADESH&apos;S COMMUNITY MARKETPLACE
            </span>

            <h1
              id="hero-heading"
              className="mt-6 max-w-[14ch] [font-family:var(--font-display)] text-[2.65rem] leading-[1.02] tracking-[-0.02em] text-balance text-[#14301F] sm:text-6xl lg:text-[4.1rem] xl:text-[4.9rem]"
            >
              Give Pre-Owned Goods A{" "}
              <span className="relative isolate inline-block text-[#31573F] italic">
                New Home
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-[0.08em] -z-10 h-[0.22em] -rotate-1 rounded-full bg-[#C9D8B6]/70"
                />
              </span>{" "}
              in Our Community
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#14301F]/70 sm:text-lg">
              Bechedaw.com is a trusted marketplace where you can buy and
              sell pre-owned products easily, safely, and with community
              reviews.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group h-12 gap-2 rounded-full bg-[#14301F] px-6 text-sm font-semibold text-[#F7F3EA] shadow-[0_18px_32px_-18px_rgba(20,48,31,0.8)] hover:-translate-y-0.5 hover:bg-[#1F4630] focus-visible:ring-[#31573F]/40 sm:px-7"
                )}
              >
                Start Selling
                <ArrowUpRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
              <Link
                href="/browse"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 rounded-full border-[#14301F]/20 bg-[#EFEADF]/70 px-6 text-sm font-semibold text-[#14301F] shadow-[0_12px_24px_-18px_rgba(20,48,31,0.4)] hover:-translate-y-0.5 hover:border-[#14301F]/30 hover:bg-[#E7E0D2] hover:text-[#14301F] focus-visible:ring-[#31573F]/40 sm:px-7"
                )}
              >
                Explore Listings
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-[5/4.85] w-full max-w-[540px] animate-in delay-150 duration-700 ease-out fade-in-0 fill-mode-both slide-in-from-bottom-4 motion-reduce:animate-none lg:max-w-none">
            <div
              aria-hidden
              className="absolute top-[3%] right-[-2%] h-[80%] w-[80%] rotate-[8deg] rounded-[2.75rem] bg-gray-100 sm:rounded-[3.5rem]"
            />
            <div
              aria-hidden
              className="absolute bottom-[9%] left-[20%] size-[30%] rounded-full bg-[#14301F]/5"
            />

            <div className="absolute top-[6%] right-0 h-[73%] w-[86%] overflow-hidden rounded-[1.75rem] border border-[#14301F]/10 bg-[#E7EDDD] shadow-[0_36px_70px_-34px_rgba(20,48,31,0.5)] sm:rounded-[2rem]">
              <Image
                src={HERO_IMAGES.sofa.src}
                alt={HERO_IMAGES.sofa.alt}
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 540px, (min-width: 640px) 480px, 86vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-[#14301F]/10 via-transparent to-transparent"
              />
              <div className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-[11px] font-semibold text-[#14301F] shadow-lg backdrop-blur-sm sm:right-4 sm:bottom-4 sm:gap-2 sm:px-4 sm:text-xs">
                <BadgeCheck aria-hidden className="size-4 text-[#31573F]" />
                Verified sellers
              </div>
            </div>

            <div className="absolute top-[1%] left-0 h-[38%] w-[42%] -rotate-[4deg] overflow-hidden rounded-[1.25rem] border-[5px] border-white bg-[#ECE5D7] shadow-[0_24px_45px_-22px_rgba(20,48,31,0.55)] sm:rounded-[1.5rem] sm:border-[6px]">
              <Image
                src={HERO_IMAGES.sneaker.src}
                alt={HERO_IMAGES.sneaker.alt}
                fill
                sizes="(min-width: 1024px) 260px, (min-width: 640px) 220px, 42vw"
                className="object-cover object-center"
              />
            </div>

            <div className="absolute bottom-[3%] left-[5%] h-[33%] w-[40%] rotate-[3deg] overflow-hidden rounded-[1.25rem] border-[5px] border-white bg-[#E7E3DE] shadow-[0_24px_45px_-22px_rgba(20,48,31,0.55)] sm:rounded-[1.5rem] sm:border-[6px]">
              <Image
                src={HERO_IMAGES.watch.src}
                alt={HERO_IMAGES.watch.alt}
                fill
                sizes="(min-width: 1024px) 260px, (min-width: 640px) 220px, 40vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

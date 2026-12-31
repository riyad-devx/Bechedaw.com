import type { ReactNode } from "react"
import { Check, ShieldCheck } from "lucide-react"

type AuthShellProps = {
  eyebrow: string
  title: ReactNode
  description: string
  highlights: string[]
  children: ReactNode
}

export function AuthShell({
  eyebrow,
  title,
  description,
  highlights,
  children,
}: AuthShellProps) {
  return (
    <section
      aria-labelledby="auth-heading"
      className="relative isolate overflow-hidden bg-white text-[#14301F]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-10rem] -left-40 size-[30rem] rounded-full bg-gray-100"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-28 bottom-[-10rem] size-[26rem] rounded-full bg-gray-100"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 xl:gap-14">
          <aside className="relative isolate overflow-hidden rounded-[2rem] border border-[#14301F]/10 bg-white p-7 text-[#14301F] shadow-[0_28px_65px_-46px_rgba(20,48,31,0.45)] sm:p-9 lg:sticky lg:top-24 lg:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full border border-[#14301F]/10"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-6 -bottom-20 size-48 rounded-full bg-gray-100 blur-2xl"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#14301F]/10 bg-gray-50 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#31573F] uppercase">
                <ShieldCheck aria-hidden className="size-3.5" />
                {eyebrow}
              </span>

              <h1
                id="auth-heading"
                className="mt-6 max-w-[13ch] [font-family:var(--font-display)] text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-balance sm:text-5xl"
              >
                {title}
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#14301F]/70 sm:text-base">
                {description}
              </p>

              <ul className="mt-8 space-y-3 border-t border-[#14301F]/10 pt-7">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-[#14301F]/80"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#E9EFDF] text-[#14301F]">
                      <Check aria-hidden className="size-3" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="rounded-[2rem] border border-[#14301F]/10 bg-white p-5 shadow-[0_28px_65px_-46px_rgba(20,48,31,0.6)] sm:p-8 lg:p-10">
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}

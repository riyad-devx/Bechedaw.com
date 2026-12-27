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
      className="relative isolate overflow-hidden bg-[#F7F3EA] text-[#14301F]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-10rem] -left-40 size-[30rem] rounded-full bg-[#E7EEDC]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-28 bottom-[-10rem] size-[26rem] rounded-full bg-[#EFE7D8]"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 xl:gap-14">
          <aside className="relative isolate overflow-hidden rounded-[2rem] bg-[#14301F] p-7 text-[#F7F3EA] shadow-[0_32px_70px_-42px_rgba(20,48,31,0.95)] sm:p-9 lg:sticky lg:top-24 lg:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full border border-[#F7F3EA]/10"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-6 -bottom-20 size-48 rounded-full bg-[#31573F]/45 blur-2xl"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F7F3EA]/15 bg-[#F7F3EA]/8 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#DCE5D0] uppercase">
                <ShieldCheck aria-hidden className="size-3.5" />
                {eyebrow}
              </span>

              <h1
                id="auth-heading"
                className="mt-6 max-w-[13ch] [font-family:var(--font-display)] text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-balance sm:text-5xl"
              >
                {title}
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F7F3EA]/75 sm:text-base">
                {description}
              </p>

              <ul className="mt-8 space-y-3 border-t border-[#F7F3EA]/12 pt-7">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-[#F7F3EA]/85"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#DCE5D0] text-[#14301F]">
                      <Check aria-hidden className="size-3" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="rounded-[2rem] border border-[#14301F]/10 bg-[#FBF8F1] p-5 shadow-[0_28px_65px_-46px_rgba(20,48,31,0.6)] sm:p-8 lg:p-10">
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}

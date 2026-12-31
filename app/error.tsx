"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, RefreshCw } from "lucide-react"

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="grid min-h-[60vh] place-items-center bg-white px-4 py-16">
      <section className="max-w-lg text-center">
        <AlertTriangle
          aria-hidden="true"
          className="mx-auto size-10 text-[#8A5B17]"
        />
        <p className="mt-5 text-sm font-semibold tracking-wide text-[#55745D]">
          SOMETHING WENT WRONG
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#14301F]">
          We couldn&apos;t load this page.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#14301F]/70">
          This is usually temporary. Try loading the page again, or head back
          to the marketplace.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center gap-2 rounded-full bg-[#1F4630] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#14301F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14301F]"
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-[#14301F]/15 bg-white px-5 py-3 text-sm font-semibold text-[#14301F] transition-colors hover:border-[#31573F]/45 hover:bg-[#EDF3E4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14301F]"
          >
            Return home
          </Link>
        </div>
      </section>
    </main>
  )
}

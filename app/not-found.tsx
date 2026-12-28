import Link from "next/link"
import { SearchX } from "lucide-react"

export default function NotFoundPage() {
  return (
    <main className="grid min-h-[60vh] place-items-center bg-[#F7F3EA] px-4 py-16">
      <section className="max-w-lg text-center">
        <SearchX aria-hidden="true" className="mx-auto size-10 text-[#55745D]" />
        <p className="mt-5 text-sm font-semibold tracking-wide text-[#55745D]">404 · PAGE NOT FOUND</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#14301F]">We couldn&apos;t find that page.</h1>
        <p className="mt-3 text-sm leading-6 text-[#14301F]/70">The address may be incorrect, or the page may have moved.</p>
        <Link href="/" className="mt-6 inline-flex rounded-full bg-[#1F4630] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14301F]">Return home</Link>
      </section>
    </main>
  )
}

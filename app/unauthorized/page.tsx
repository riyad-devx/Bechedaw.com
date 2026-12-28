import Link from "next/link"
import { ShieldX } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <main className="grid min-h-[60vh] place-items-center bg-[#F7F3EA] px-4 py-16">
      <section className="max-w-lg text-center">
        <ShieldX aria-hidden="true" className="mx-auto size-10 text-[#8A2F1F]" />
        <p className="mt-5 text-sm font-semibold tracking-wide text-[#8A2F1F]">ACCESS NOT AVAILABLE</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#14301F]">You don&apos;t have access to this page.</h1>
        <p className="mt-3 text-sm leading-6 text-[#14301F]/70">Sign in with an account that has the required role, or return to the marketplace.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login" className="rounded-full border border-[#14301F]/20 px-5 py-3 text-sm font-semibold text-[#14301F] hover:bg-white">Sign in</Link>
          <Link href="/" className="rounded-full bg-[#1F4630] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14301F]">Return home</Link>
        </div>
      </section>
    </main>
  )
}

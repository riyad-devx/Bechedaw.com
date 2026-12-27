import { Mail } from "lucide-react"

export default function ContactPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL

  return (
    <main className="min-h-[70vh] bg-[#F7F3EA] px-4 py-14 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl rounded-3xl border border-[#14301F]/10 bg-white p-7 sm:p-10">
        <p className="text-sm font-medium text-[#55745D]">We are here to help</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#14301F]">Contact Bechedaw.com</h1>
        <p className="mt-4 text-base leading-7 text-[#14301F]/70">For account, listing, or order questions, contact the Bechedaw team by email.</p>
        {contactEmail ? (
          <a href={`mailto:${contactEmail}`} className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#1F4630] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14301F]">
            <Mail aria-hidden="true" className="size-4" />
            {contactEmail}
          </a>
        ) : (
          <p role="status" className="mt-7 rounded-2xl bg-[#F7F3EA] p-4 text-sm text-[#14301F]/70">Contact email has not been configured yet.</p>
        )}
      </section>
    </main>
  )
}

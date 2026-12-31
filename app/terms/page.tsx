export default function TermsPage() {
  return (
    <main className="min-h-[70vh] bg-white px-4 py-14 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-[#14301F]/10 bg-white p-8 sm:p-10">
        <p className="text-sm font-medium text-[#55745D]">Legal</p>
        <h1 className="text-4xl font-semibold tracking-tight text-[#14301F]">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm leading-7 text-[#14301F]/75">
          Bechedaw.com is a community marketplace for pre-owned goods. By using the
          platform, you agree to provide accurate account and listing details, comply
          with admin moderation decisions, and conduct transactions honestly.
        </p>
        <section className="space-y-2 text-sm leading-7 text-[#14301F]/75">
          <h2 className="text-base font-semibold text-[#14301F]">Seller &amp; Listing Moderation</h2>
          <p>
            Seller accounts require Admin approval before creating listings. All new or
            edited listings are reviewed before appearing publicly.
          </p>
        </section>
        <section className="space-y-2 text-sm leading-7 text-[#14301F]/75">
          <h2 className="text-base font-semibold text-[#14301F]">Orders &amp; Payments</h2>
          <p>
            Online payments are processed through Stripe Checkout and verified server-side
            before orders are confirmed. Buyers may submit one review per delivered order.
          </p>
        </section>
      </article>
    </main>
  )
}

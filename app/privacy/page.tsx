export default function PrivacyPage() {
  return (
    <main className="min-h-[70vh] bg-white px-4 py-14 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-[#14301F]/10 bg-white p-8 sm:p-10">
        <p className="text-sm font-medium text-[#55745D]">Legal</p>
        <h1 className="text-4xl font-semibold tracking-tight text-[#14301F]">
          Privacy Policy
        </h1>
        <p className="text-sm leading-7 text-[#14301F]/75">
          Bechedaw.com stores only the account, listing, order, payment reference, and
          review information required to operate the marketplace. Passwords are handled
          securely by Better Auth, and online payment details are processed directly by
          Stripe.
        </p>
        <p className="text-sm leading-7 text-[#14301F]/75">
          The Bechedaw AI Assistant receives only public approved listing and category
          records — never private user emails, addresses, or payment credentials.
        </p>
      </article>
    </main>
  )
}

export default function FaqPage() {
  const items = [
    {
      q: "How do I become a seller?",
      a: "Register with the Seller role or apply through Become a Seller in your User Dashboard. An Admin must approve your application before you can create listings.",
    },
    {
      q: "Why is my new or edited listing pending?",
      a: "Every new or edited listing is reviewed by an Admin before becoming publicly visible to help keep the marketplace trustworthy.",
    },
    {
      q: "How are payments verified?",
      a: "Buy Now redirects you to Stripe Checkout. Your order is marked paid and confirmed only after the server verifies payment directly with Stripe.",
    },
    {
      q: "When can I leave a review?",
      a: "Buyers can submit one rating and comment per order after the seller ships the item and the buyer marks it as delivered.",
    },
  ]

  return (
    <main className="min-h-[70vh] bg-white px-4 py-14 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-[#14301F]/10 bg-white p-8 sm:p-10">
        <p className="text-sm font-medium text-[#55745D]">Help</p>
        <h1 className="text-4xl font-semibold tracking-tight text-[#14301F]">
          Frequently Asked Questions
        </h1>
        <dl className="space-y-5">
          {items.map((item) => (
            <div key={item.q} className="border-b border-[#14301F]/10 pb-4 last:border-b-0">
              <dt className="font-semibold text-[#14301F]">{item.q}</dt>
              <dd className="mt-1.5 text-sm leading-6 text-[#14301F]/75">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  )
}

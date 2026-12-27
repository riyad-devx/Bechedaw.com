import Link from "next/link"

import type { Category } from "@/lib/server-api"

export default async function CategoriesPage() {
  const apiUrl = process.env.NEXT_PUBLIC_SERVER_API_URL ?? "http://localhost:5000"
  let categories: Category[] = []
  let hasError = false
  try {
    const response = await fetch(`${apiUrl}/api/category`, { cache: "no-store" })
    if (!response.ok) throw new Error("Category API request failed")
    const result = (await response.json()) as { data?: { categories?: Category[] } }
    categories = (result.data?.categories ?? []).filter((category) => category.isActive !== false)
  } catch {
    hasError = true
  }

  return (
    <main className="min-h-[70vh] bg-[#F7F3EA] px-4 py-14 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-[#55745D]">Explore the marketplace</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#14301F]">Categories</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#14301F]/70">Browse approved listings by the categories maintained by Bechedaw admins.</p>
        {hasError ? (
          <p role="alert" className="mt-8 rounded-2xl border border-[#8A2F1F]/15 bg-white p-5 text-sm text-[#8A2F1F]">Categories could not be loaded. Please try again later.</p>
        ) : categories.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const id = category._id ?? category.id
              return (
                <article key={id ?? category.name} className="rounded-3xl border border-[#14301F]/10 bg-white p-5">
                  <h2 className="text-xl font-semibold text-[#14301F]">{category.name || "Category"}</h2>
                  {category.description && <p className="mt-2 text-sm leading-6 text-[#14301F]/70">{category.description}</p>}
                  {id && <Link href={`/browse?categoryId=${encodeURIComponent(id)}`} className="mt-5 inline-flex rounded-full bg-[#1F4630] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14301F]">Browse this category</Link>}
                </article>
              )
            })}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-[#14301F]/20 bg-white p-8 text-sm text-[#14301F]/70">No active categories are available yet.</p>
        )}
      </section>
    </main>
  )
}

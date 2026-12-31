
import Link from "next/link"

import { CategoryImage } from "@/components/category-image"
import type { Category } from "@/lib/server-api"

export const dynamic = "force-dynamic"

function extractCategories(result: unknown): Category[] {
  if (Array.isArray(result)) {
    return result as Category[]
  }

  if (!result || typeof result !== "object") {
    return []
  }

  const data = result as Record<string, unknown>

  if (Array.isArray(data.categories)) {
    return data.categories as Category[]
  }

  if (Array.isArray(data.category)) {
    return data.category as Category[]
  }

  if (data.data && typeof data.data === "object") {
    const nested = data.data as Record<string, unknown>

    if (Array.isArray(nested.categories)) {
      return nested.categories as Category[]
    }

    if (Array.isArray(nested.category)) {
      return nested.category as Category[]
    }
  }

  if (Array.isArray(data.data)) {
    return data.data as Category[]
  }

  return []
}

export default async function CategoriesPage() {
  const apiUrl = (
    process.env.NEXT_PUBLIC_SERVER_API_URL ?? "http://localhost:5000"
  ).replace(/\/+$/, "")

  let categories: Category[] = []  
  let hasError = false

  try {
    const response = await fetch(`${apiUrl}/category`, {
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error("Category API request failed")
    }

    const result: unknown = await response.json()

    categories = extractCategories(result).filter(
      (category) => category.isActive !== false,
    )
  } catch (error) {
    console.error("Failed to load categories:", error)
    hasError = true
  }

  return (
    <main className="min-h-[70vh] bg-white px-4 py-14 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-[#55745D]">
          Explore the marketplace
        </p>

        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#14301F]">
          Categories
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-[#14301F]/70">
          Browse approved listings by the categories maintained by Bechedaw admins.
        </p>

        {hasError ? (
          <p
            role="alert"
            className="mt-8 rounded-2xl border border-[#8A2F1F]/15 bg-white p-5 text-sm text-[#8A2F1F]"
          >
            Categories could not be loaded. Please try again later.
          </p>
        ) : categories.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const id = category._id ?? category.id

              return (
                <article
                  key={id ?? category.name}
                  className="overflow-hidden rounded-3xl border border-[#14301F]/10 bg-white shadow-[0_12px_36px_-28px_rgba(20,48,31,0.55)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_54px_-30px_rgba(20,48,31,0.5)]"
                >
                  <CategoryImage
                    category={category}
                    className="rounded-none border-b border-[#14301F]/10"
                  />

                  <div className="p-5">
                    <h2 className="text-xl font-semibold text-[#14301F]">
                      {category.name || "Category"}
                    </h2>

                    {category.description && (
                      <p className="mt-2 text-sm leading-6 text-[#14301F]/70">
                        {category.description}
                      </p>
                    )}

                    {id && (
                      <Link
                        href={`/browse?categoryId=${encodeURIComponent(id)}`}
                        className="mt-5 inline-flex rounded-full bg-[#1F4630] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14301F]"
                      >
                        Browse this category
                      </Link>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-[#14301F]/20 bg-white p-8 text-sm text-[#14301F]/70">
            No active categories are available yet.
          </p>
        )}
      </section>
    </main>
  )
}

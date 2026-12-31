"use client"

import Image from "next/image"
import { useState } from "react"
import { Package } from "lucide-react"

import { getCategoryFallbackImageUrl, getCategoryImageUrl } from "@/lib/category-images"
import { cn } from "@/lib/utils"
import type { Category } from "@/lib/server-api"

type CategoryImageProps = {
  category?: Category | null
  className?: string
}

export function CategoryImage({ category, className }: CategoryImageProps) {
  const [failed, setFailed] = useState(false)
  const url = failed ? getCategoryFallbackImageUrl(category) : getCategoryImageUrl(category)

  if (!url) {
    return (
      <div
        className={cn(
          "relative grid w-full place-items-center bg-[#E9EFDF] text-[#55745D]",
          className
        )}
        style={{ aspectRatio: "16 / 10" }}
        aria-hidden="true"
      >
        <Package className="size-10" strokeWidth={1.4} />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "relative group overflow-hidden rounded-2xl bg-[#E9EFDF]",
        className
      )}
      style={{ aspectRatio: "16 / 10" }}
    >
      <Image
        src={url}
        alt={category?.name ? `${category.name} category illustration` : "Category illustration"}
        fill
        unoptimized
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
        onError={() => setFailed(true)}
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
    </div>
  )
}

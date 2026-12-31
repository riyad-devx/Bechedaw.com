"use client"

import Image from "next/image"
import { useState } from "react"
import { Package, X } from "lucide-react"

type AdminListingImagesProps = {
  images?: string[]
  title?: string
}

export function AdminListingImages({ images, title }: AdminListingImagesProps) {
  const urls = (images ?? []).filter((url) => typeof url === "string" && url.trim() !== "")
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({})
  const [previewOpen, setPreviewOpen] = useState(false)

  if (urls.length === 0) {
    return (
      <div className="flex h-16 w-24 items-center justify-center rounded-lg bg-[#E9EFDF] text-[#55745D]">
        <Package aria-hidden="true" className="size-6" strokeWidth={1.5} />
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center gap-1.5">
        {urls.map((url, index) => {
          if (failedUrls[url]) {
            return (
              <div
                key={url}
                className="grid h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#E9EFDF] text-[#55745D]"
              >
                <Package aria-hidden="true" className="size-5" strokeWidth={1.5} />
              </div>
            )
          }
          return (
            <button
              key={url}
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#E9EFDF]"
              aria-label={`Open image for ${title || "listing"}`}
            >
              <Image
                src={url}
                alt={title ? `${title} image ${index + 1}` : "Listing image"}
                fill
                unoptimized
                sizes="56px"
                onError={() => setFailedUrls((current) => ({ ...current, [url]: true }))}
                className="object-cover"
              />
            </button>
          )
        })}
      </div>

      {previewOpen && urls[0] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14301F]/20 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${title || "Listing"} images`}
        >
          <div className="relative max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-30px_rgba(20,48,31,0.6)]">
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-[#14301F]/80 text-[#F7F3EA]"
              aria-label="Close image preview"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
            {urls.map((url, index) => (
              <div key={url} className="relative h-[50vh] w-full bg-[#14301F]/5">
                {failedUrls[url] ? (
                  <div className="grid h-full w-full place-items-center text-[#55745D]">
                    <Package aria-hidden="true" className="size-10" strokeWidth={1.5} />
                  </div>
                ) : (
                  <Image
                    src={url}
                    alt={title ? `${title} image ${index + 1}` : "Listing image"}
                    fill
                    unoptimized
                    sizes="100vw"
                    className="object-contain"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

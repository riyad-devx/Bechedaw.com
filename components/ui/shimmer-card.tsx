import type { HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

export default function LoadingShimmer({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-[#14301F]/10", className)}
      {...props}
    />
  )
}

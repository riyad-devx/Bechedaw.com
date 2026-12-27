import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import {
  ALLOWED_LISTING_IMAGE_TYPES,
  MAX_LISTING_IMAGE_BYTES,
  validateListingImageFile,
} from "@/lib/listing-validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_REQUEST_BYTES = MAX_LISTING_IMAGE_BYTES + 1024 * 1024
const UPLOAD_LIMIT = 20
const UPLOAD_WINDOW_MS = 5 * 60 * 1000

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
])

type ImgBBResponse = {
  success?: boolean
  data?: {
    url?: string
    display_url?: string
  }
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

/**
 * Detects common image formats from their file signature so a renamed
 * non-image file cannot be forwarded to ImgBB.
 */
function detectImageType(buffer: Buffer): string | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg"
  }

  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return "image/png"
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp"
  }

  if (
    buffer.length >= 6 &&
    (buffer.subarray(0, 6).toString("ascii") === "GIF87a" ||
      buffer.subarray(0, 6).toString("ascii") === "GIF89a")
  ) {
    return "image/gif"
  }

  return null
}

export async function POST(request: Request) {
  let session
  try {
    session = await auth.api.getSession({ headers: request.headers })
  } catch {
    return fail("We couldn't verify your session. Please log in again.", 401)
  }

  if (!session?.user) {
    return fail("Please log in to upload listing images.", 401)
  }

  const sessionUser = session.user as {
    id: string
    role?: unknown
    sellerStatus?: unknown
  }

  if (
    sessionUser.role !== "seller" ||
    sessionUser.sellerStatus !== "approved"
  ) {
    return fail("An approved seller account is required to upload images.", 403)
  }

  const limit = rateLimit(
    `listing-image-upload:${sessionUser.id}`,
    UPLOAD_LIMIT,
    UPLOAD_WINDOW_MS
  )
  if (!limit.ok) {
    return NextResponse.json(
      {
        error:
          "Too many upload attempts. Please wait a few minutes and try again.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    )
  }

  const apiKey = process.env.IMGBB_API_KEY
  if (!apiKey) {
    return fail("Image uploads are not configured on this server.", 500)
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0)
  if (contentLength > MAX_REQUEST_BYTES) {
    return fail(
      "The image is too large. Please upload an image under 5 MB.",
      413
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return fail("The upload request could not be read.", 400)
  }

  const file = formData.get("file")
  if (!file || typeof file === "string") {
    return fail("Please choose an image to upload.", 400)
  }

  const fileError = validateListingImageFile({
    type: file.type,
    size: file.size,
  })
  if (fileError) {
    const status =
      file.size <= 0
        ? 400
        : file.size > MAX_LISTING_IMAGE_BYTES
          ? 413
          : 415
    return fail(fileError, status)
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const declaredType = file.type === "image/jpg" ? "image/jpeg" : file.type
  const detectedType = detectImageType(buffer)

  if (
    !detectedType ||
    detectedType !== declaredType ||
    !ALLOWED_LISTING_IMAGE_TYPES.includes(
      detectedType as (typeof ALLOWED_LISTING_IMAGE_TYPES)[number]
    )
  ) {
    return fail(
      "That file does not look like a valid JPG, PNG, WebP, or GIF image.",
      415
    )
  }

  const baseName =
    file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^\w-]+/g, "-")
      .slice(0, 80) || "bechedaw-listing"
  const body = new URLSearchParams({
    image: buffer.toString("base64"),
    name: baseName,
  })

  let response: Response
  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(20_000),
      }
    )
  } catch {
    return fail(
      "The image service could not be reached. Please try again in a moment.",
      502
    )
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ImgBBResponse | null

  if (!response.ok || !payload?.success || !payload.data?.url) {
    return fail(
      "The image service could not accept this file. Please try another image.",
      502
    )
  }

  return NextResponse.json({ url: payload.data.url })
}

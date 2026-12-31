import { NextResponse } from "next/server"

import { rateLimit } from "@/lib/rate-limit"
import {
  ALLOWED_PROFILE_IMAGE_TYPES,
  MAX_PROFILE_IMAGE_BYTES,
  validateProfileImageFile,
} from "@/lib/register-validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_REQUEST_BYTES = MAX_PROFILE_IMAGE_BYTES + 1024 * 1024
const UPLOAD_LIMIT = 10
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
  error?: {
    message?: string
  }
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

function getClientKey(request: Request): string {
  // Prefer headers set by the hosting platform (Vercel) over the client-sent
  // `x-forwarded-for` chain, which can be spoofed when no proxy overwrites it.
  const vercelForwardedFor = request.headers.get("x-vercel-forwarded-for")
  const vercelIp = vercelForwardedFor?.split(",")[0]?.trim()
  const realIp = request.headers.get("x-real-ip")?.trim()
  const forwardedFor = request.headers.get("x-forwarded-for")
  const forwardedIp = forwardedFor?.split(",")[0]?.trim()
  const ip = vercelIp || realIp || forwardedIp
  return (ip || "unknown").slice(0, 100)
}

function getRequestOrigin(request: Request): string | null {
  const origin = request.headers.get("origin")?.trim()
  if (origin) {
    return origin.replace(/\/+$/, "")
  }

  const referer = request.headers.get("referer")?.trim()
  if (referer) {
    try {
      return new URL(referer).origin.replace(/\/+$/, "")
    } catch {
      return null
    }
  }

  return null
}

function isAllowedUploadOrigin(request: Request): boolean {
  const requestOrigin = getRequestOrigin(request)
  if (!requestOrigin) {
    return false
  }

  let ownOrigin: string | null = null
  try {
    ownOrigin = new URL(request.url).origin.replace(/\/+$/, "")
  } catch {
    ownOrigin = null
  }

  if (ownOrigin && requestOrigin === ownOrigin) {
    return true
  }

  const configuredOrigins = [
    process.env.BETTER_AUTH_URL,
    ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "").split(","),
    ...(process.env.TRUSTED_ORIGINS ?? "").split(","),
  ]
    .map((origin) => origin?.trim().replace(/\/+$/, ""))
    .filter((origin): origin is string => Boolean(origin))

  return configuredOrigins.includes(requestOrigin)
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
  if (!isAllowedUploadOrigin(request)) {
    return fail(
      "Uploads must be started from the Bechedaw.com app. Please refresh the page and try again.",
      403
    )
  }

  const limit = rateLimit(
    `profile-image-upload:${getClientKey(request)}`,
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
    return fail("The image is too large. Please upload a file under 5 MB.", 413)
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return fail("The upload request could not be read.", 400)
  }

  const file = formData.get("file")
  if (!file || typeof file === "string") {
    return fail("Please choose a profile image to upload.", 400)
  }

  const fileError = validateProfileImageFile({
    type: file.type,
    size: file.size,
  })
  if (fileError) {
    const status =
      file.size <= 0 ? 400 : file.size > MAX_PROFILE_IMAGE_BYTES ? 413 : 415
    return fail(fileError, status)
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const declaredType = file.type === "image/jpg" ? "image/jpeg" : file.type
  const detectedType = detectImageType(buffer)

  if (
    !detectedType ||
    detectedType !== declaredType ||
    !ALLOWED_PROFILE_IMAGE_TYPES.includes(
      detectedType as (typeof ALLOWED_PROFILE_IMAGE_TYPES)[number]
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
      .slice(0, 80) || "bechedaw-profile"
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

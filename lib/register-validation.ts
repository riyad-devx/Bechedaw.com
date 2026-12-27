export const SIGNUP_ROLES = ["user", "seller"] as const

export type SignupRole = (typeof SIGNUP_ROLES)[number]

export const NAME_MAX_LENGTH = 100
export const EMAIL_MAX_LENGTH = 254
export const PASSWORD_MIN_LENGTH = 6
export const PASSWORD_MAX_LENGTH = 128

export const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024

export const ALLOWED_PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateRegistrationName(name: string): string | null {
  const trimmed = name.trim()
  if (!trimmed) return "Please enter your name."
  if (trimmed.length > NAME_MAX_LENGTH) {
    return `Name must be ${NAME_MAX_LENGTH} characters or fewer.`
  }
  return null
}

export function validateRegistrationEmail(email: string): string | null {
  const trimmed = email.trim()
  if (!trimmed) return "Please enter your email address."
  if (trimmed.length > EMAIL_MAX_LENGTH) {
    return "Please enter a valid email address."
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Please enter a valid email address."
  }
  return null
}

export function validateRegistrationPassword(password: string): string | null {
  if (!password) return "Please enter a password."
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    return "Password must include at least one uppercase letter and one lowercase letter."
  }
  return null
}

export function validateSignupRole(role: unknown): role is SignupRole {
  return role === "user" || role === "seller"
}

export function validateProfileImageFile(file: {
  type: string
  size: number
}): string | null {
  const mimeType = file.type === "image/jpg" ? "image/jpeg" : file.type
  if (
    !ALLOWED_PROFILE_IMAGE_TYPES.includes(
      mimeType as (typeof ALLOWED_PROFILE_IMAGE_TYPES)[number]
    )
  ) {
    return "Please upload a JPG, PNG, WebP, or GIF image."
  }
  if (file.size <= 0) return "The selected image is empty."
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    return "The image is too large. Please upload a file under 5 MB."
  }
  return null
}

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

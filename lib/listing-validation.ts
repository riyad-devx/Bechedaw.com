export const LISTING_TITLE_MAX_LENGTH = 120
export const LISTING_DESCRIPTION_MAX_LENGTH = 2000
export const LISTING_LOCATION_MAX_LENGTH = 120
export const MAX_LISTING_IMAGES = 6
export const MAX_LISTING_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_LISTING_PRICE = 1_000_000_000

export const ALLOWED_LISTING_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const

export const LISTING_CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
] as const

export type ListingCondition = (typeof LISTING_CONDITIONS)[number]["value"]

export type ListingFormValues = {
  title: string
  description: string
  categoryId: string
  condition: string
  price: string
  location: string
  images: string[]
}

export type ListingFormField = keyof ListingFormValues

export type ListingFormErrors = Partial<Record<ListingFormField, string>>

const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/

export function validateListingTitle(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return "Title is required."
  if (trimmed.length > LISTING_TITLE_MAX_LENGTH) {
    return `Title must be ${LISTING_TITLE_MAX_LENGTH} characters or fewer.`
  }
  return null
}

export function validateListingDescription(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return "Description is required."
  if (trimmed.length > LISTING_DESCRIPTION_MAX_LENGTH) {
    return `Description must be ${LISTING_DESCRIPTION_MAX_LENGTH} characters or fewer.`
  }
  return null
}

export function validateListingCategory(value: string): string | null {
  if (!value.trim()) return "Please select a category."
  return null
}

export function validateListingCondition(value: string): string | null {
  if (!LISTING_CONDITIONS.some((condition) => condition.value === value)) {
    return "Please select a valid condition."
  }
  return null
}

export function validateListingPrice(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return "Price is required."
  if (!PRICE_PATTERN.test(trimmed)) {
    return "Enter a valid price with up to 2 decimal places."
  }
  const price = Number(trimmed)
  if (!Number.isFinite(price) || price <= 0) {
    return "Price must be greater than 0."
  }
  if (price > MAX_LISTING_PRICE) {
    return "Price is too large."
  }
  return null
}

export function validateListingLocation(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return "Location is required."
  if (trimmed.length > LISTING_LOCATION_MAX_LENGTH) {
    return `Location must be ${LISTING_LOCATION_MAX_LENGTH} characters or fewer.`
  }
  return null
}

export function validateListingImages(images: string[]): string | null {
  if (images.length > MAX_LISTING_IMAGES) {
    return `You can upload up to ${MAX_LISTING_IMAGES} images.`
  }
  for (const image of images) {
    if (!/^https?:\/\//i.test(image.trim())) {
      return "One or more image URLs are invalid. Please remove and re-upload them."
    }
  }
  return null
}

export function validateListingForm(
  values: ListingFormValues
): ListingFormErrors {
  const errors: ListingFormErrors = {}

  const titleError = validateListingTitle(values.title)
  if (titleError) errors.title = titleError

  const descriptionError = validateListingDescription(values.description)
  if (descriptionError) errors.description = descriptionError

  const categoryError = validateListingCategory(values.categoryId)
  if (categoryError) errors.categoryId = categoryError

  const conditionError = validateListingCondition(values.condition)
  if (conditionError) errors.condition = conditionError

  const priceError = validateListingPrice(values.price)
  if (priceError) errors.price = priceError

  const locationError = validateListingLocation(values.location)
  if (locationError) errors.location = locationError

  const imagesError = validateListingImages(values.images)
  if (imagesError) errors.images = imagesError

  return errors
}

export function validateListingImageFile(file: {
  type: string
  size: number
}): string | null {
  const mimeType = file.type === "image/jpg" ? "image/jpeg" : file.type
  if (
    !ALLOWED_LISTING_IMAGE_TYPES.includes(
      mimeType as (typeof ALLOWED_LISTING_IMAGE_TYPES)[number]
    )
  ) {
    return "Please upload a JPG, PNG, WebP, or GIF image."
  }
  if (file.size <= 0) return "The selected image is empty."
  if (file.size > MAX_LISTING_IMAGE_BYTES) {
    return "Each image must be 5 MB or smaller."
  }
  return null
}

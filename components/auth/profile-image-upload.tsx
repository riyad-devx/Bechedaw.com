"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { ChangeEvent, DragEvent } from "react"
import { AlertCircle, ImageUp, Loader2, RefreshCw, Trash2 } from "lucide-react"

import {
  ALLOWED_PROFILE_IMAGE_TYPES,
  formatFileSize,
  validateProfileImageFile,
} from "@/lib/register-validation"
import { cn } from "@/lib/utils"

type ProfileImageUploadProps = {
  id: string
  file: File | null
  onFileChange: (file: File | null) => void
  error?: string | null
  onErrorChange?: (error: string | null) => void
  disabled?: boolean
  uploading?: boolean
}

export function ProfileImageUpload({
  id,
  file,
  onFileChange,
  error,
  onErrorChange,
  disabled = false,
  uploading = false,
}: ProfileImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const isBusy = disabled || uploading
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file]
  )

  useEffect(() => {
    if (!previewUrl) return

    return () => {
      URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFile = (nextFile: File | null) => {
    if (isBusy) return

    if (!nextFile) {
      onErrorChange?.(null)
      onFileChange(null)
      return
    }

    const validationError = validateProfileImageFile(nextFile)
    if (validationError) {
      onErrorChange?.(validationError)
      return
    }

    onErrorChange?.(null)
    onFileChange(nextFile)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null
    handleFile(nextFile)
    // Allow choosing the same file again after removing or fixing an error.
    event.target.value = ""
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (isBusy) return
    handleFile(event.dataTransfer.files?.[0] ?? null)
  }

  const handleRemove = () => {
    if (isBusy) return
    onErrorChange?.(null)
    onFileChange(null)
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-[#14301F]">Profile photo</p>

      <input
        ref={inputRef}
        id={id}
        name="profileImage"
        type="file"
        accept={ALLOWED_PROFILE_IMAGE_TYPES.join(",")}
        onChange={handleInputChange}
        disabled={isBusy}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : hintId}
        className="sr-only"
      />

      {previewUrl ? (
        <div className="rounded-2xl border border-[#14301F]/12 bg-[#FBF8F1] p-3">
          <div className="flex items-center gap-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-[#14301F]/10 bg-[#E7EEDC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Selected profile photo preview"
                className="size-full object-cover"
              />
              {uploading ? (
                <span className="absolute inset-0 grid place-items-center bg-[#14301F]/60 text-[#F7F3EA]">
                  <Loader2 aria-hidden className="size-5 animate-spin" />
                </span>
              ) : null}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#14301F]">
                {file?.name}
              </p>
              <p className="mt-0.5 text-xs text-[#14301F]/55">
                {file ? formatFileSize(file.size) : null}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <label
                  htmlFor={id}
                  aria-disabled={isBusy}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#14301F]/15 bg-[#F7F3EA] px-3 py-1.5 text-xs font-semibold text-[#14301F] transition-colors hover:border-[#31573F]/45 hover:bg-[#EDF3E4] focus-within:ring-2 focus-within:ring-[#31573F]/35",
                    isBusy && "pointer-events-none opacity-50"
                  )}
                >
                  <RefreshCw aria-hidden className="size-3.5" />
                  Change photo
                </label>
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-3 py-1.5 text-xs font-semibold text-[#8A2F1F] transition-colors hover:bg-[#8A2F1F]/8 focus-visible:ring-2 focus-visible:ring-[#8A2F1F]/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                >
                  <Trash2 aria-hidden className="size-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault()
            if (!isBusy) setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-6 text-center transition-all duration-200 focus-within:ring-2 focus-within:ring-[#31573F]/35 focus-within:ring-offset-2 focus-within:ring-offset-[#FBF8F1]",
            isDragging
              ? "border-[#31573F] bg-[#EDF3E4]"
              : "border-[#14301F]/20 bg-[#FBF8F1] hover:border-[#31573F]/50 hover:bg-[#F7F3EA]",
            isBusy && "pointer-events-none opacity-60"
          )}
        >
          <span className="grid size-11 place-items-center rounded-full bg-[#E7EEDC] text-[#31573F]">
            <ImageUp aria-hidden className="size-5" />
          </span>
          <span className="text-sm font-semibold text-[#14301F]">
            Click to upload or drag and drop
          </span>
          <span className="text-xs text-[#14301F]/55">
            JPG, PNG, WebP or GIF · up to 5 MB
          </span>
        </label>
      )}

      <p id={hintId} className="text-[13px] leading-5 text-[#14301F]/60">
        Your photo helps buyers and sellers recognize you.
      </p>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-[13px] leading-5 font-medium text-[#8A2F1F]"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}

// Simple toast types - no complex generic issues
export type ToastType = "success" | "error" | "info"

export interface Toast {
  id: string
  title: string
  description: string
  type?: ToastType
}
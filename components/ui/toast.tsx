"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { CheckCircle2, Info, X, XCircle } from "lucide-react"

export type ToastType = "success" | "error" | "info"

export interface Toast {
  id: string
  title: string
  description: string
  type: ToastType
}

export type AddToastInput = {
  title: string
  description?: string
  type?: ToastType
  duration?: number
}

const DEFAULT_TOAST_DURATION = 5500

const ToastContext = createContext<{
  toasts: Toast[]
  addToast: (toast: AddToastInput) => string
  dismiss: (id: string) => void
  dismissAll: () => void
} | null>(null)

const TYPE_STYLES: Record<
  ToastType,
  { container: string; icon: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-900",
    icon: "text-emerald-600",
    Icon: CheckCircle2,
  },
  error: {
    container: "border-red-200 bg-red-50 text-red-900",
    icon: "text-red-600",
    Icon: XCircle,
  },
  info: {
    container: "border-sky-200 bg-sky-50 text-sky-900",
    icon: "text-sky-600",
    Icon: Info,
  },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    const timerMap = timers.current
    return () => {
      timerMap.forEach((timer) => clearTimeout(timer))
      timerMap.clear()
    }
  }, [])

  const addToast = useCallback(
    (toast: AddToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      const newToast: Toast = {
        id,
        title: toast.title,
        description: toast.description ?? "",
        type: toast.type ?? "info",
      }

      setToasts((prev) => {
        // Avoid stacking identical toasts from repeated clicks/requests.
        const isDuplicate = prev.some(
          (existing) =>
            existing.title === newToast.title &&
            existing.description === newToast.description &&
            existing.type === newToast.type,
        )
        if (isDuplicate) return prev
        return [...prev, newToast]
      })

      const duration = toast.duration ?? DEFAULT_TOAST_DURATION
      if (duration > 0) {
        const timer = setTimeout(() => {
          timers.current.delete(id)
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }, duration)
        timers.current.set(id, timer)
      }

      return id
    },
    [],
  )

  const dismissAll = useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer))
    timers.current.clear()
    setToasts([])
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, addToast, dismiss, dismissAll }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map((toast) => {
          const styles = TYPE_STYLES[toast.type]
          const Icon = styles.Icon
          return (
            <div
              key={toast.id}
              role={toast.type === "error" ? "alert" : "status"}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg backdrop-blur-sm ${styles.container}`}
            >
              <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${styles.icon}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-xs leading-relaxed opacity-80">
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-full p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider")
  }
  return ctx
}

export default ToastProvider

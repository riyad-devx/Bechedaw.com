"use client"

import { useEffect } from "react"
import Link from "next/link"

/**
 * Handles errors thrown in the root layout. Per Next.js requirements this
 * component renders its own <html> and <body> and applies inline styles because
 * global styles are not guaranteed to be loaded when the root layout fails.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          backgroundColor: "#ffffff",
          color: "#14301F",
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          padding: "2rem",
        }}
      >
        <title>Something went wrong | Bechedaw.com</title>
        <main style={{ maxWidth: "32rem", textAlign: "center" }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.875rem",
              fontWeight: 600,
              letterSpacing: "0.05em",
              color: "#55745D",
            }}
          >
            SOMETHING WENT WRONG
          </p>
          <h1
            style={{
              margin: "0.5rem 0 0",
              fontSize: "1.875rem",
              lineHeight: 1.2,
              fontWeight: 600,
            }}
          >
            Bechedaw.com couldn&apos;t load.
          </h1>
          <p
            style={{
              margin: "0.75rem 0 0",
              fontSize: "0.875rem",
              lineHeight: 1.625,
              color: "rgba(20, 48, 31, 0.7)",
            }}
          >
            An unexpected error interrupted the page. Please try again.
          </p>
          <div
            style={{
              marginTop: "1.5rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{
                border: 0,
                borderRadius: "9999px",
                backgroundColor: "#1F4630",
                color: "#ffffff",
                padding: "0.75rem 1.25rem",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                borderRadius: "9999px",
                border: "1px solid rgba(20, 48, 31, 0.15)",
                color: "#14301F",
                padding: "0.75rem 1.25rem",
                fontSize: "0.875rem",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Return home
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}

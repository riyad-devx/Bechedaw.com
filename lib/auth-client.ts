import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

import type { auth } from "@/lib/auth"

// In the browser, auth requests go to the same origin so the HttpOnly session
// cookie is always set on the Next.js app. During SSR, use the configured app URL.
export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.BETTER_AUTH_URL,
  plugins: [inferAdditionalFields<typeof auth>()],
})

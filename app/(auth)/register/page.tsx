import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/auth-shell"
import { RegistrationForm } from "@/components/auth/registration-form"

export const metadata: Metadata = {
  title: "Create Account | Bechedaw.com",
  description:
    "Create a Bechedaw.com account to buy moderated pre-owned listings or apply to sell in your community.",
}

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join Bechedaw.com"
      title={
        <>
          Give pre-owned goods a{" "}
          <span className="text-[#31573F] italic">new home.</span>
        </>
      }
      description="Create one account to shop verified listings or apply to sell pre-owned items in your community."
      highlights={[
        "Buy right away with an active buyer account.",
        "Apply to sell and let an Admin review your seller application.",
        "One account for orders, listings, reviews, and profile settings.",
      ]}
    >
      <RegistrationForm />
    </AuthShell>
  )
}

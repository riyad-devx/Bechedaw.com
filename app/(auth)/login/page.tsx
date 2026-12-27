import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/auth-shell"
import { LoginForm } from "@/components/auth/login-form"

export const metadata: Metadata = {
  title: "Log In | Bechedaw.com",
  description:
    "Log in to your Bechedaw.com account to manage purchases, listings, and your community marketplace profile.",
}

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          Pick up where you{" "}
          <span className="text-[#DCE5D0] italic">left off.</span>
        </>
      }
      description="Log in to keep buying and selling pre-owned goods in a trusted community marketplace."
      highlights={[
        "Continue conversations and orders from your buyer dashboard.",
        "Manage listings and sales from your seller dashboard.",
        "Keep your profile and reviews in one place.",
      ]}
    >
      <LoginForm />
    </AuthShell>
  )
}

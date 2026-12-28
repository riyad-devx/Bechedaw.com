import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dashboard | Bechedaw.com",
}

export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold text-[#14301F]">Dashboard</h1>
      <p className="mt-4 text-sm leading-relaxed text-[#14301F]/70">
        Your dashboard is coming soon.
      </p>
    </div>
  )
}

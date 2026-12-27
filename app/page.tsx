import { Instrument_Serif } from "next/font/google"

import { Hero } from "@/components/home/hero"

const displaySerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
})

export default function Page() {
  return (
    <main className={displaySerif.variable}>
      <Hero />
    </main>
  )
}

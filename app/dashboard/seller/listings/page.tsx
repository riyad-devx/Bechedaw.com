import { redirect } from "next/navigation"

export default function SellerListingsRedirectPage() {
  redirect("/dashboard/seller/my-listings")
}

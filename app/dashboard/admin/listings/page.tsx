"use client"

import { useEffect, useState } from "react"

import { AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { apiFetch } from "@/lib/server-api"
import {
  fetchAdminCategories,
  fetchAdminListings,
  type AdminCategory,
  type AdminListing,
} from "@/lib/admin-api"

export default function AdminListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [condition, setCondition] = useState("")
  const [sort, setSort] = useState("createdAt")
  const [order, setOrder] = useState("desc")
  const [notice, setNotice] = useState<string | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      const query: Record<string, string> = {}
      if (search) query.search = search
      if (status) query.status = status
      if (categoryId) query.categoryId = categoryId
      if (condition) query.condition = condition
      if (sort !== "createdAt") query.sort = sort
      if (order !== "desc") query.order = order
      const data = await fetchAdminListings(query)
      setListings(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load listings")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [search, status, categoryId, condition, sort, order])

  useEffect(() => {
    fetchAdminCategories()
      .then((data) => setCategories(data))
      .catch(() => setCategories([]))
  }, [])

  async function handleSetStatus(listing: AdminListing, newStatus: string) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/admin/listings/${listing._id}`, {
        method: "PATCH",
        body: { status: newStatus },
      })
      setNotice(`Listing ${newStatus}.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update listing")
    }
  }

  async function handleToggleFeature(listing: AdminListing) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/admin/listings/${listing._id}`, {
        method: "PATCH",
        body: { isFeatured: !listing.isFeatured },
      })
      setNotice(listing.isFeatured ? "Listing removed from featured items." : "Listing marked as featured.")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update listing")
    }
  }

  async function handleRemove(listing: AdminListing) {
    if (!window.confirm(`Remove listing "${listing.title}"? This cannot be undone.`)) return
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/admin/listings/${listing._id}`, { method: "DELETE" })
      setNotice("Listing removed.")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove listing")
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Listings" description="Search and filter marketplace listings, review pending submissions, and manage featured placement." />
      {notice ? <AdminNotice tone="success">{notice}</AdminNotice> : null}
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search title or description"
          className="h-10 w-56 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
          <option value="active">Active</option>
        </select>
        <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any category</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>{category.name}</option>
          ))}
        </select>
        <select value={condition} onChange={(event) => setCondition(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any condition</option>
          <option value="new">new</option>
          <option value="like-new">like-new</option>
          <option value="used">used</option>
          <option value="refurbished">refurbished</option>
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="createdAt">Newest</option>
          <option value="title">Title A–Z</option>
          <option value="price">Price</option>
          <option value="views">Most viewed</option>
        </select>
        <select value={order} onChange={(event) => setOrder(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      {isLoading ? (
        <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
      ) : error ? null : listings.length === 0 ? (
        <div className="p-8 text-center text-sm text-[#14301F]/70">No listings found.</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Condition</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing._id} className="border-b border-[#14301F]/10">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#14301F]">{listing.title}</div>
                    {listing.description && (
                      <div className="text-xs text-[#14301F]/60">{listing.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.categoryName ?? listing.categoryId}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.price.toLocaleString("en-US")}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.condition}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.status}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{String(listing.isFeatured)}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.views}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {listing.status === "pending" && (
                        <>
                          <button
                            onClick={() => void handleSetStatus(listing, "approved")}
                            className="rounded-md border border-[#1F4630] px-3 py-1 text-xs font-medium text-[#1F4630] hover:bg-[#1F4630] hover:text-white transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => void handleSetStatus(listing, "rejected")}
                            className="rounded-md border border-red-500 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => void handleToggleFeature(listing)}
                        className="rounded-md border border-[#14301F] px-3 py-1 text-xs font-medium text-[#14301F] hover:bg-[#14301F] hover:text-white transition-colors"
                      >
                        {listing.isFeatured ? "Unfeature" : "Feature"}
                      </button>
                      <button
                        onClick={() => void handleRemove(listing)}
                        className="rounded-md border border-red-500 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

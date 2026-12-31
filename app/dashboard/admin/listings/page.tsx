"use client"

import { useEffect, useState } from "react"

import { AdminListingImages } from "@/components/admin/admin-listing-images"
import { AdminButton, ConfirmDialog, AdminStatusBadge, AdminTableSkeleton } from "@/components/admin/admin-ui-kit"
import { AdminEmptyState, AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { useToast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/server-api"
import {
  fetchAdminCategories,
  fetchAdminListings,
  type AdminCategory,
  type AdminListing,
} from "@/lib/admin-api"

export default function AdminListingsPage() {
  const { addToast } = useToast()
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
  const [confirmRemove, setConfirmRemove] = useState<AdminListing | null>(null)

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
      await apiFetch(`/admin/listings/${encodeURIComponent(listing._id)}`, {
        method: "PATCH",
        body: { status: newStatus },
      })
      const message = `Listing ${newStatus}.`
      setNotice(message)
      addToast({ title: "Listing updated", description: message, type: "success" })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update listing"
      setError(message)
      addToast({ title: "Update failed", description: message, type: "error" })
    }
  }

  async function handleToggleFeature(listing: AdminListing) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/admin/listings/${encodeURIComponent(listing._id)}`, {
        method: "PATCH",
        body: { isFeatured: !listing.isFeatured },
      })
      const message = listing.isFeatured
        ? "Listing removed from featured items."
        : "Listing marked as featured."
      setNotice(message)
      addToast({ title: "Listing updated", description: message, type: "success" })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update listing"
      setError(message)
      addToast({ title: "Update failed", description: message, type: "error" })
    }
  }

  async function handleRemove(listing: AdminListing) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/admin/listings/${encodeURIComponent(listing._id)}`, { method: "DELETE" })
      setNotice("Listing removed.")
      addToast({
        title: "Listing removed",
        description: "The listing has been removed.",
        type: "success",
      })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to remove listing"
      setError(message)
      addToast({ title: "Remove failed", description: message, type: "error" })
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
          className="h-10 w-56 rounded-xl border border-[#14301F]/15 bg-white px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
          <option value="active">Active</option>
        </select>
        <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any category</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>{category.name}</option>
          ))}
        </select>
        <select value={condition} onChange={(event) => setCondition(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="">Any condition</option>
          <option value="new">new</option>
          <option value="like-new">like-new</option>
          <option value="used">used</option>
          <option value="refurbished">refurbished</option>
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="createdAt">Newest</option>
          <option value="title">Title A–Z</option>
          <option value="price">Price</option>
          <option value="views">Most viewed</option>
        </select>
        <select value={order} onChange={(event) => setOrder(event.target.value)} className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15">
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      {isLoading ? (
        <AdminTableSkeleton rows={6} columns={8} />
      ) : error ? null : listings.length === 0 ? (
        <AdminEmptyState title="No listings found" description="Try adjusting your search or filters." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Image</th>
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
                    <AdminListingImages images={listing.images} title={listing.title} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#14301F]">{listing.title}</div>
                    {listing.description && (
                      <div className="text-xs text-[#14301F]/60">{listing.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.categoryName ?? listing.categoryId}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.price.toLocaleString("en-US")}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.condition}</td>
                  <td className="px-4 py-3"><AdminStatusBadge status={listing.status} /></td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.isFeatured ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{listing.views}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {listing.status === "pending" && (
                        <>
                          <AdminButton variant="approve" onClick={() => void handleSetStatus(listing, "approved")}>Approve</AdminButton>
                          <AdminButton variant="reject" onClick={() => void handleSetStatus(listing, "rejected")}>Reject</AdminButton>
                        </>
                      )}
                      <AdminButton variant="feature" onClick={() => void handleToggleFeature(listing)}>
                        {listing.isFeatured ? "Unfeature" : "Feature"}
                      </AdminButton>
                      <AdminButton variant="danger" onClick={() => setConfirmRemove(listing)}>Remove</AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={confirmRemove !== null}
        title="Remove listing"
        message={
          confirmRemove
            ? `Remove listing "${confirmRemove.title}"? This cannot be undone.`
            : ""
        }
        confirmLabel="Remove"
        onCancel={() => setConfirmRemove(null)}
        onConfirm={() => {
          if (confirmRemove) void handleRemove(confirmRemove)
          setConfirmRemove(null)
        }}
      />
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"

import { AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { apiFetch } from "@/lib/server-api"
import {
  fetchAdminUser,
  fetchAdminUsers,
  type AdminUser,
  type AdminUserDetail,
} from "@/lib/admin-api"

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [role, setRole] = useState("")
  const [isBanned, setIsBanned] = useState("")
  const [detail, setDetail] = useState<AdminUserDetail | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      const query: Record<string, string> = {}
      if (search) query.search = search
      if (role) query.role = role
      if (isBanned) query.isBanned = isBanned
      const data = await fetchAdminUsers(query)
      setUsers(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [search, role, isBanned])

  async function handleToggleBan(user: AdminUser) {
    if (
      !window.confirm(
        user.isBanned
          ? `Unban ${user.name}?`
          : `Ban ${user.name}? This will prevent the account from signing in.`
      )
    ) {
      return
    }
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/admin/users/${user._id}`, {
        method: "PATCH",
        body: { isBanned: !user.isBanned },
      })
      setNotice(user.isBanned ? `${user.name} can sign in again.` : `${user.name} is banned.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user")
    }
  }

  async function handlePromote(user: AdminUser) {
    if (!window.confirm(`Promote ${user.name} to an approved seller?`)) return
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/admin/users/${user._id}/promote`, { method: "POST" })
      setNotice(`${user.name} is now an approved seller.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to promote user")
    }
  }

  async function handleView(user: AdminUser) {
    setDetail(null)
    setDetailError(null)
    try {
      const data = await fetchAdminUser(user._id)
      setDetail(data)
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Failed to load user details")
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Users" description="Search accounts, review user details, manage access, and promote eligible users to approved sellers." />
      {notice ? <AdminNotice tone="success">{notice}</AdminNotice> : null}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name or email"
          className="h-10 w-56 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        >
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="seller">Seller</option>
        </select>
        <select
          value={isBanned}
          onChange={(event) => setIsBanned(event.target.value)}
          className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        >
          <option value="">Any ban status</option>
          <option value="true">Banned</option>
          <option value="false">Not banned</option>
        </select>
      </div>

      {isLoading ? (
        <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
      ) : error ? (
        <AdminNotice tone="error">{error}</AdminNotice>
      ) : users.length === 0 ? (
        <div className="p-8 text-center text-sm text-[#14301F]/70">No users found.</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Seller Status</th>
                <th className="px-4 py-3">Listings</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b border-[#14301F]/10">
                  <td className="px-4 py-3 font-medium text-[#14301F]">{user.name}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{user.email}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{user.role}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{user.sellerStatus ?? "—"}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{user.listingCount ?? 0}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{user.orderCount ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => void handleView(user)}
                        className="rounded-md border border-[#1F4630] px-3 py-1 text-xs font-medium text-[#1F4630] hover:bg-[#1F4630] hover:text-white transition-colors"
                      >
                        View
                      </button>
                      {user.role !== "seller" && user.role !== "admin" && (
                        <button
                          onClick={() => void handlePromote(user)}
                          className="rounded-md border border-[#14301F] px-3 py-1 text-xs font-medium text-[#14301F] hover:bg-[#14301F] hover:text-white transition-colors"
                        >
                          Promote to seller
                        </button>
                      )}
                      <button
                        onClick={() => void handleToggleBan(user)}
                        className="rounded-md border border-red-500 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                      >
                        {user.isBanned ? "Unban" : "Ban"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div className="rounded-2xl border border-[#14301F]/10 bg-white/60 p-4">
          <h2 className="text-lg font-semibold text-[#14301F]">User Details</h2>
          <p className="mt-1 text-sm text-[#14301F]/80">{detail.name} ({detail.email})</p>
          <p className="mt-1 text-sm text-[#14301F]/80">
            Role: {detail.role} · Seller status: {detail.sellerStatus ?? "—"} · Banned: {String(detail.isBanned)}
          </p>
          <h3 className="mt-4 text-base font-semibold text-[#14301F]">Orders</h3>
          {detail.orders.length === 0 ? (
            <p className="text-sm text-[#14301F]/70">No orders found.</p>
          ) : (
            <table className="mt-2 w-full text-left text-sm">
              <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                <tr>
                  <th className="px-2 py-2">Order</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                {detail.orders.map((order) => (
                  <tr key={order._id} className="border-t border-[#14301F]/10">
                    <td className="px-2 py-2 text-[#14301F]/80">{order._id}</td>
                    <td className="px-2 py-2 text-[#14301F]/80">{order.status}</td>
                    <td className="px-2 py-2 text-[#14301F]/80">{order.amount.toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h3 className="mt-4 text-base font-semibold text-[#14301F]">Listings</h3>
          {detail.listings.length === 0 ? (
            <p className="text-sm text-[#14301F]/70">No listings found.</p>
          ) : (
            <table className="mt-2 w-full text-left text-sm">
              <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
                <tr>
                  <th className="px-2 py-2">Title</th>
                  <th className="px-2 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {detail.listings.map((listing) => (
                  <tr key={listing._id} className="border-t border-[#14301F]/10">
                    <td className="px-2 py-2 text-[#14301F]/80">{listing.title}</td>
                    <td className="px-2 py-2 text-[#14301F]/80">{listing.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {detailError && <p role="alert" className="text-sm text-[#8A2F1F]">{detailError}</p>}
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"

import { AdminButton, ConfirmDialog, AdminTableSkeleton } from "@/components/admin/admin-ui-kit"
import { AdminEmptyState, AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { useToast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/server-api"
import {
  fetchAdminUser,
  fetchAdminUsers,
  type AdminUser,
  type AdminUserDetail,
} from "@/lib/admin-api"

export default function AdminUsersPage() {
  const { addToast } = useToast()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [role, setRole] = useState("")
  const [isBanned, setIsBanned] = useState("")
  const [detail, setDetail] = useState<AdminUserDetail | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<{
    title: string
    message: string
    action: () => void | Promise<void>
  } | null>(null)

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

  async function runToggleBan(user: AdminUser) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/admin/users/${user._id}`, {
        method: "PATCH",
        body: { isBanned: !user.isBanned },
      })
      const message = user.isBanned
        ? `${user.name} can sign in again.`
        : `${user.name} is banned.`
      setNotice(message)
      addToast({
        title: user.isBanned ? "User unbanned" : "User banned",
        description: message,
        type: "success",
      })
      await load()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update user"
      setError(message)
      addToast({ title: "Update failed", description: message, type: "error" })
    }
  }

  async function runPromote(user: AdminUser) {
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/admin/users/${user._id}/promote`, { method: "POST" })
      const message = `${user.name} is now an approved seller.`
      setNotice(message)
      addToast({ title: "User promoted", description: message, type: "success" })
      await load()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to promote user"
      setError(message)
      addToast({ title: "Promotion failed", description: message, type: "error" })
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
          className="h-10 w-56 rounded-xl border border-[#14301F]/15 bg-white px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        >
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="seller">Seller</option>
        </select>
        <select
          value={isBanned}
          onChange={(event) => setIsBanned(event.target.value)}
          className="h-10 rounded-xl border border-[#14301F]/15 bg-white px-3 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        >
          <option value="">Any ban status</option>
          <option value="true">Banned</option>
          <option value="false">Not banned</option>
        </select>
      </div>

      {isLoading ? (
        <AdminTableSkeleton rows={6} columns={7} />
      ) : error ? (
        <AdminNotice tone="error">{error}</AdminNotice>
      ) : users.length === 0 ? (
        <AdminEmptyState title="No users found" description="Try adjusting your search or filters." />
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
                      <AdminButton variant="view" onClick={() => void handleView(user)}>View</AdminButton>
                      {(user.role !== "admin" &&
                        (user.role !== "seller" || user.sellerStatus === "pending")) && (
                        <AdminButton
                          variant="edit"
                          onClick={() =>
                            setConfirm({
                              title:
                                user.role === "seller"
                                  ? "Approve seller"
                                  : "Promote user",
                              message:
                                user.role === "seller"
                                  ? `Approve ${user.name}'s seller account?`
                                  : `Promote ${user.name} to an approved seller?`,
                              action: () => void runPromote(user),
                            })
                          }
                        >
                          {user.role === "seller" ? "Approve" : "Promote to seller"}
                        </AdminButton>
                      )}
                      <AdminButton
                        variant={user.isBanned ? "success" : "danger"}
                        onClick={() =>
                          setConfirm({
                            title: user.isBanned ? "Unban user" : "Ban user",
                            message: user.isBanned
                              ? `Unban ${user.name}?`
                              : `Ban ${user.name}? This will prevent the account from signing in.`,
                            action: () => void runToggleBan(user),
                          })
                        }
                      >
                        {user.isBanned ? "Unban" : "Ban"}
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.title ?? ""}
        message={confirm?.message ?? ""}
        confirmLabel="Confirm"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm) void confirm.action()
          setConfirm(null)
        }}
      />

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

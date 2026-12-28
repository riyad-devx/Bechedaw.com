"use client"

import { useEffect, useState, type FormEvent } from "react"

import { AdminEmptyState, AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui"
import { apiFetch } from "@/lib/server-api"
import { fetchAdminCategories, type AdminCategory } from "@/lib/admin-api"

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [image, setImage] = useState("")
  const [isActive, setIsActive] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editImage, setEditImage] = useState("")
  const [editIsActive, setEditIsActive] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      const data = await fetchAdminCategories()
      setCategories(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function handleCreate(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || !description.trim() || !image.trim()) {
      setError("Name, description, and image are required.")
      return
    }
    setError(null)
    setNotice(null)
    try {
      await apiFetch("/api/category", {
        method: "POST",
        body: { name: name.trim(), description: description.trim(), image: image.trim(), isActive },
      })
      setName("")
      setDescription("")
      setImage("")
      setIsActive(true)
      setNotice("Category created.")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category")
    }
  }

  function startEdit(category: AdminCategory) {
    if (!category._id) return
    setEditingId(category._id)
    setEditName(category.name ?? "")
    setEditDescription(category.description ?? "")
    setEditImage(category.image ?? "")
    setEditIsActive(Boolean(category.isActive))
  }

  async function handleUpdate(event: FormEvent) {
    event.preventDefault()
    if (!editingId) return
    if (!editName.trim() || !editDescription.trim() || !editImage.trim()) {
      setError("Name, description, and image are required.")
      return
    }
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/category/${editingId}`, {
        method: "PATCH",
        body: {
          name: editName.trim(),
          description: editDescription.trim(),
          image: editImage.trim(),
          isActive: editIsActive,
        },
      })
      setEditingId(null)
      setNotice("Category updated.")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update category")
    }
  }

  async function handleDelete(category: AdminCategory) {
    if (!window.confirm(`Delete category "${category.name}"?`)) return
    if (!category._id) return
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/category/${category._id}`, { method: "DELETE" })
      setNotice("Category deleted.")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete category")
    }
  }

  async function handleToggleActive(category: AdminCategory) {
    if (!category._id) return
    setError(null)
    setNotice(null)
    try {
      await apiFetch(`/api/category/${category._id}`, {
        method: "PATCH",
        body: { isActive: !category.isActive },
      })
      setNotice(category.isActive ? "Category deactivated." : "Category activated.")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update category status")
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Categories" description="Create and maintain marketplace categories. Categories linked to listings are protected from deletion by the API." />
      {notice ? <AdminNotice tone="success">{notice}</AdminNotice> : null}
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}

      <form
        onSubmit={(event) => void handleCreate(event)}
        className="grid gap-3 rounded-2xl border border-[#14301F]/10 bg-white/60 p-4 sm:grid-cols-4"
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Description"
          className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <input
          value={image}
          onChange={(event) => setImage(event.target.value)}
          placeholder="Image URL"
          className="h-10 rounded-xl border border-[#14301F]/15 bg-[#FBF8F1] px-4 text-sm text-[#14301F] outline-none focus:border-[#31573F]/55 focus:ring-2 focus:ring-[#31573F]/15"
        />
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-[#14301F]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="size-4"
            />
            Active
          </label>
          <button
            type="submit"
            className="h-10 rounded-xl bg-[#14301F] px-4 text-sm font-semibold text-[#F7F3EA] transition-colors hover:bg-[#1F4630]"
          >
            Create
          </button>
        </div>
      </form>

      {isLoading ? (
        <div className="p-8 text-sm text-[#14301F]/70">Loading...</div>
      ) : error ? null : categories.length === 0 ? (
        <AdminEmptyState title="No categories yet" description="Create the first marketplace category using the form above." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#14301F]/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#14301F]/5 text-xs font-semibold tracking-wide text-[#14301F]/70 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Active</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category._id} className="border-b border-[#14301F]/10">
                  <td className="px-4 py-3 font-medium text-[#14301F]">{category.name}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{category.description}</td>
                  <td className="px-4 py-3 text-[#14301F]/80">{category.image}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${category.isActive ? "bg-emerald-50 text-emerald-900" : "bg-[#14301F]/5 text-[#14301F]/65"}`}>{category.isActive ? "Active" : "Inactive"}</span></td>
                  <td className="px-4 py-3">
                    {editingId === category._id ? (
                      <form onSubmit={(event) => void handleUpdate(event)} className="flex flex-wrap gap-2">
                        <input value={editName} onChange={(event) => setEditName(event.target.value)} className="h-9 w-32 rounded-lg border border-[#14301F]/15 bg-[#FBF8F1] px-2 text-sm text-[#14301F]" />
                        <input value={editDescription} onChange={(event) => setEditDescription(event.target.value)} className="h-9 w-40 rounded-lg border border-[#14301F]/15 bg-[#FBF8F1] px-2 text-sm text-[#14301F]" />
                        <input value={editImage} onChange={(event) => setEditImage(event.target.value)} className="h-9 w-40 rounded-lg border border-[#14301F]/15 bg-[#FBF8F1] px-2 text-sm text-[#14301F]" />
                        <button type="submit" className="rounded-md bg-[#14301F] px-3 py-1 text-xs font-medium text-[#F7F3EA]">Save</button>
                        <button type="button" onClick={() => setEditingId(null)} className="rounded-md border border-[#14301F] px-3 py-1 text-xs font-medium text-[#14301F]">Cancel</button>
                      </form>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(category)}
                          className="rounded-md border border-[#1F4630] px-3 py-1 text-xs font-medium text-[#1F4630] hover:bg-[#1F4630] hover:text-white transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => void handleToggleActive(category)}
                          className="rounded-md border border-[#14301F]/20 px-3 py-1 text-xs font-medium text-[#14301F] hover:bg-[#14301F]/5"
                        >
                          {category.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          onClick={() => void handleDelete(category)}
                          className="rounded-md border border-red-500 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    )}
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

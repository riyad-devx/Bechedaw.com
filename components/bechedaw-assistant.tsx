"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { Bot, Send, X } from "lucide-react"

import { apiFetch } from "@/lib/server-api"

type AssistantListing = {
  id: string
  title: string
  price: number
  condition: string
  location: string
}

type ChatMessage = {
  role: "user" | "assistant"
  content: string
}

export function BechedawAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [recommendations, setRecommendations] = useState<AssistantListing[]>([])
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || isSending) return

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user" as const, content },
    ].slice(-8)
    setMessages(nextMessages)
    setDraft("")
    setError(null)
    setIsSending(true)

    try {
      const response = await apiFetch<{
        reply: string
        listings: AssistantListing[]
      }>("/api/assistant", {
        method: "POST",
        includeAuth: false,
        body: { messages: nextMessages },
      })
      const completedMessages: ChatMessage[] = [
        ...nextMessages,
        { role: "assistant" as const, content: response.reply },
      ].slice(-8)
      setMessages(completedMessages)
      setRecommendations(response.listings)
    } catch (requestError) {
      setMessages(messages)
      setDraft(content)
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The assistant could not reply right now.",
      )
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          aria-label="Bechedaw Assistant chat"
          className="mb-3 flex h-[min(34rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-[#14301F]/15 bg-[#FBF8F1] shadow-2xl"
        >
          <header className="flex items-center justify-between bg-[#14301F] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot aria-hidden="true" className="size-5" />
              <div>
                <h2 className="text-sm font-semibold">Bechedaw Assistant</h2>
                <p className="text-xs text-white/70">Marketplace help and real listings</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="rounded-full p-2 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.length === 0 && (
              <p className="rounded-2xl bg-white p-3 text-sm leading-6 text-[#14301F]/75">
                Ask about buying, selling, payments, reviews, or finding a product.
              </p>
            )}
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-6 ${
                  message.role === "user"
                    ? "ml-auto bg-[#DDE8D7] text-[#14301F]"
                    : "bg-white text-[#14301F]"
                }`}
              >
                {message.content}
              </p>
            ))}
            {isSending && <p role="status" className="text-sm text-[#14301F]/65">Checking approved listings…</p>}
            {error && <p role="alert" className="rounded-xl bg-[#8A2F1F]/10 p-3 text-sm text-[#8A2F1F]">{error}</p>}
            {recommendations.length > 0 && (
              <div className="space-y-2 border-t border-[#14301F]/10 pt-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#14301F]/60">Approved listings</h3>
                {recommendations.map((listing) => (
                  <Link
                    key={listing.id}
                    href={`/listing/${listing.id}`}
                    className="block rounded-2xl border border-[#14301F]/10 bg-white p-3 hover:border-[#31573F]/35"
                  >
                    <h4 className="text-sm font-semibold text-[#14301F]">{listing.title}</h4>
                    <p className="mt-1 text-xs text-[#14301F]/65">
                      ৳{listing.price.toLocaleString("en-US")} · {listing.condition} · {listing.location}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#14301F]/10 bg-white p-3">
            <label className="sr-only" htmlFor="bechedaw-assistant-message">Ask the assistant</label>
            <input
              id="bechedaw-assistant-message"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={500}
              placeholder="Ask a question…"
              className="min-w-0 flex-1 rounded-full border border-[#14301F]/20 px-4 py-2 text-sm outline-none focus:border-[#31573F] focus:ring-2 focus:ring-[#31573F]/15"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isSending}
              aria-label="Send message"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1F4630] text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send aria-hidden="true" className="size-4" />
            </button>
          </form>
        </section>
      )}
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="ml-auto flex items-center gap-2 rounded-full bg-[#1F4630] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#14301F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14301F]"
      >
        <Bot aria-hidden="true" className="size-5" />
        Bechedaw Assistant
      </button>
    </div>
  )
}

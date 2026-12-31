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

const GREETING =
  "Hi there! Looking for something special? Tell me what you need and I'll help you find it."

const QUICK_PROMPTS = ["Furniture under 10,000", "How do I sell?"]

export function BechedawAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [recommendations, setRecommendations] = useState<AssistantListing[]>([])
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function sendMessage(rawContent: string) {
    const content = rawContent.trim()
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
        reply?: unknown
        listings?: unknown
      }>("/assistant", {
        method: "POST",
        includeAuth: false,
        body: { messages: nextMessages },
      })

      if (typeof response?.reply !== "string" || !response.reply.trim()) {
        throw new Error(
          "The assistant returned an unexpected response. Please try again."
        )
      }

      const safeListings: AssistantListing[] = Array.isArray(response.listings)
        ? response.listings.filter(
            (item): item is AssistantListing =>
              item !== null &&
              typeof item === "object" &&
              typeof (item as AssistantListing).id === "string" &&
              typeof (item as AssistantListing).title === "string" &&
              typeof (item as AssistantListing).price === "number" &&
              typeof (item as AssistantListing).condition === "string" &&
              typeof (item as AssistantListing).location === "string"
          )
        : []

      const completedMessages: ChatMessage[] = [
        ...nextMessages,
        { role: "assistant" as const, content: response.reply },
      ].slice(-8)
      setMessages(completedMessages)
      setRecommendations(safeListings)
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await sendMessage(draft)
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          aria-label="Bechedaw Assistant chat"
          className="mb-3 flex h-[min(34rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#14301F]/10 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-[#0E746B] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot aria-hidden="true" className="size-5" />
              <div>
                <h2 className="text-sm font-semibold">Bechedaw Assistant</h2>
                <p className="text-xs text-white/80">
                  Here to help you find a good thing
                </p>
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
              <p className="max-w-[90%] rounded-2xl bg-[#F1F0EC] px-3 py-2 text-sm leading-6 text-[#14301F]">
                {GREETING}
              </p>
            )}
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-6 ${
                  message.role === "user"
                    ? "ml-auto bg-[#0E746B] text-white"
                    : "bg-[#F1F0EC] text-[#14301F]"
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
                      ৳
                      {Number.isFinite(listing.price)
                        ? listing.price.toLocaleString("en-US")
                        : "—"}{" "}
                      · {listing.condition} · {listing.location}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-[#14301F]/10 bg-white p-3"
          >
            <div className="mb-2 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={isSending}
                  className="rounded-full border border-[#14301F]/15 bg-white px-3 py-1.5 text-xs text-[#14301F]/80 transition hover:border-[#0E746B]/40 hover:text-[#0E746B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="bechedaw-assistant-message">Ask the assistant</label>
              <input
                id="bechedaw-assistant-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={500}
                placeholder="Ask me anything..."
                className="min-w-0 flex-1 rounded-xl border border-[#14301F]/15 px-4 py-2.5 text-sm outline-none focus:border-[#0E746B] focus:ring-2 focus:ring-[#0E746B]/15"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isSending}
                aria-label="Send message"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-[#0E746B] text-white transition hover:bg-[#0B5F57] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send aria-hidden="true" className="size-4" />
              </button>
            </div>
          </form>
        </section>
      )}
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="ml-auto flex items-center gap-2 rounded-full bg-[#0E746B] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#0B5F57] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14301F]"
      >
        <Bot aria-hidden="true" className="size-5" />
        Bechedaw Assistant
      </button>
    </div>
  )
}

"use client"

import { useEffect, useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { PRIORITY_LABELS } from "@/lib/constants"

interface ComplaintAiBadgeProps {
  complaintId?: string
  initialAiCategory: string | null
  initialPriority: string
}

interface AiTriageResponse {
  aiCategory: string | null
  priority: string | null
}

const POLL_INTERVAL_MS = 4000
const MAX_POLL_ATTEMPTS = 60

export function ComplaintAiBadge({
  complaintId,
  initialAiCategory,
  initialPriority,
}: ComplaintAiBadgeProps) {
  const [aiState, setAiState] = useState<AiTriageResponse>({
    aiCategory: initialAiCategory,
    priority: initialPriority,
  })

  useEffect(() => {
    if (aiState.aiCategory || !complaintId) return

    let cancelled = false
    let attempts = 0

    const poll = async () => {
      if (cancelled) return
      attempts += 1
      if (attempts > MAX_POLL_ATTEMPTS) return

      try {
        const res = await fetch(`/api/complaints/${complaintId}`, {
          cache: "no-store",
        })
        if (res.ok) {
          const data = (await res.json()) as AiTriageResponse
          if (data.aiCategory) {
            setAiState({
              aiCategory: data.aiCategory,
              priority: data.priority ?? initialPriority,
            })
            return
          }
        }
      } catch (error) {
        console.error("[ComplaintAiBadge] Failed to poll AI triage", error)
      }

      window.setTimeout(poll, POLL_INTERVAL_MS)
    }

    void poll()

    return () => {
      cancelled = true
    }
  }, [complaintId, initialPriority, aiState.aiCategory])

  const badgeText = useMemo(() => {
    if (!aiState.aiCategory) {
      return "Generating..."
    }

    const parts = [`AI: ${aiState.aiCategory}`]
    if (aiState.priority) {
      parts.push(PRIORITY_LABELS[aiState.priority as keyof typeof PRIORITY_LABELS])
    }

    return parts.join(" · ")
  }, [aiState.aiCategory, aiState.priority])

  return (
    <div className="flex items-center gap-2">
      <Badge
        variant={aiState.aiCategory ? "default" : "secondary"}
        className="h-auto whitespace-normal break-words text-left"
      >
        {badgeText}
      </Badge>
    </div>
  )
}

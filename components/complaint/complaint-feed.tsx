"use client"

import { useEffect, useRef, useCallback, useState } from "react"
import { useInView } from "react-intersection-observer"

import { FeedComplaintCard } from "./feed-complaint-card"
import { TouristProfileModal } from "./tourist-profile-modal"
import type { ComplaintStatus, Priority, ComplaintCategory } from "@/lib/constants"

export interface PublicComplaintFeedItem {
  id: string
  referenceNo: string
  title: string
  description: string
  category: ComplaintCategory
  status: ComplaintStatus
  priority: Priority
  createdAt: Date
  evidenceCount: number
  previewImage?: string | null
  imageUrls: string[]
  tourist: { id: string; displayName: string }
}

interface FeedState {
  complaints: PublicComplaintFeedItem[]
  page: number
  hasMore: boolean
  isLoading: boolean
  error: string | null
}

interface ComplaintFeedProps {
  initialComplaints: PublicComplaintFeedItem[]
  userRole?: string
  userId?: string
  filters?: {
    category?: ComplaintCategory
    status?: ComplaintStatus[]
  }
}

export function ComplaintFeed({
  initialComplaints,
  userRole,
  filters,
}: ComplaintFeedProps) {
  const [state, setState] = useState<FeedState>({
    complaints: initialComplaints,
    page: 1,
    hasMore: initialComplaints.length > 0,
    isLoading: false,
    error: null,
  })

  const [selectedTourist, setSelectedTourist] = useState<{
    id: string
    displayName: string
  } | null>(null)

  const { ref, inView } = useInView()
  const observerTarget = useRef<HTMLDivElement>(null)

  const fetchMoreComplaints = useCallback(async () => {
    if (state.isLoading || !state.hasMore) return

    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const searchParams = new URLSearchParams({
        page: String(state.page + 1),
        limit: "10",
      })

      if (filters?.category) {
        searchParams.set("category", filters.category)
      }

      if (filters?.status?.length) {
        searchParams.set("status", filters.status.join(","))
      }

      const response = await fetch(`/api/complaints/feed?${searchParams}`)

      if (!response.ok) {
        throw new Error("Failed to fetch complaints")
      }

      const data = await response.json()

      setState((prev) => ({
        ...prev,
        complaints: [...prev.complaints, ...data.complaints],
        page: data.page,
        hasMore: data.hasMore,
        isLoading: false,
      }))
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to load more complaints",
      }))
    }
  }, [state.page, state.isLoading, state.hasMore, filters])

  useEffect(() => {
    if (inView && state.hasMore && !state.isLoading) {
      fetchMoreComplaints()
    }
  }, [inView, state.hasMore, state.isLoading, fetchMoreComplaints])

  const getRequesterName = (tourist: { displayName: string }) => {
    // Show "Anonymous" to non-logged-in users
    if (!userRole) return "Anonymous"

    // Show "Anonymous" to tourists (non-authorities)
    if (userRole !== "AUTHORITY") return "Anonymous"

    // Show actual name to authorities
    return tourist.displayName
  }

  const getRequesterLink = () => {
    // Only authorities can view tourist profiles
    return userRole === "AUTHORITY"
  }

  return (
    <>
      <div className="space-y-4">
        {state.complaints.length === 0 ? (
          <div className="rounded-lg border border-border/50 bg-surface p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No complaints found. Be the first to file one!
            </p>
          </div>
        ) : (
          <>
            {state.complaints.map((complaint) => (
              <FeedComplaintCard
                key={complaint.id}
                id={complaint.id}
                referenceNo={complaint.referenceNo}
                title={complaint.title}
                description={complaint.description}
                category={complaint.category}
                status={complaint.status}
                priority={complaint.priority}
                createdAt={complaint.createdAt}
                evidenceCount={complaint.evidenceCount}
                previewImage={complaint.previewImage}
                imageUrls={complaint.imageUrls ?? []}
                requesterName={getRequesterName(complaint.tourist)}
                requesterLink={
                  getRequesterLink() ? `/tourists/${complaint.tourist.id}` : undefined
                }
                onRequesterClick={
                  getRequesterLink()
                    ? () => setSelectedTourist(complaint.tourist)
                    : undefined
                }
              />
            ))}

            {/* Infinite scroll trigger */}
            {state.hasMore && (
              <div ref={observerTarget} className="flex justify-center py-8">
                {state.isLoading && (
                  <div className="text-sm text-muted-foreground">
                    Loading more complaints...
                  </div>
                )}
              </div>
            )}

            {state.error && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
                {state.error}
              </div>
            )}
          </>
        )}

        {/* Hidden observer element for infinite scroll */}
        <div ref={ref} className="h-1" />
      </div>

      {/* Tourist Profile Modal */}
      {selectedTourist && userRole === "AUTHORITY" && (
        <TouristProfileModal
          touristId={selectedTourist.id}
          open={!!selectedTourist}
          onOpenChange={(open) => {
            if (!open) setSelectedTourist(null)
          }}
        />
      )}
    </>
  )
}

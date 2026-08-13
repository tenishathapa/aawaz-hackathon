"use client"

import { useEffect, useState } from "react"
import { ArrowSquareOut } from "@phosphor-icons/react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface TouristProfileData {
  id: string
  displayName: string
  email: string
  complaintCount: number
  recentComplaints: Array<{
    id: string
    referenceNo: string
    title: string
    status: string
  }>
}

interface TouristProfileModalProps {
  touristId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TouristProfileModal({
  touristId,
  open,
  onOpenChange,
}: TouristProfileModalProps) {
  const [profile, setProfile] = useState<TouristProfileData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    const fetchProfile = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/tourists/${touristId}/profile`)

        if (!response.ok) {
          throw new Error("Failed to fetch tourist profile")
        }

        const data = await response.json()
        setProfile(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [open, touristId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-sm text-muted-foreground">Loading profile...</p>
          </div>
        ) : error ? (
          <div className="py-8">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : profile ? (
          <div className="space-y-6">
            <DialogHeader>
              <DialogTitle>Tourist Profile</DialogTitle>
              <DialogDescription>
                View requester information and complaint history
              </DialogDescription>
            </DialogHeader>

            {/* Profile Header */}
            <div className="flex items-center gap-4 pb-4 border-b">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-sm font-semibold text-primary">
                {profile.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{profile.displayName}</h3>
                <p className="text-xs text-muted-foreground">{profile.email}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-surface-strong/50 p-3 text-center">
                <p className="text-2xl font-bold text-primary">{profile.complaintCount}</p>
                <p className="text-xs text-muted-foreground mt-1">Total Complaints</p>
              </div>
              <div className="rounded-lg bg-surface-strong/50 p-3 text-center">
                <p className="text-2xl font-bold text-accent">
                  {profile.recentComplaints.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Recent Complaints</p>
              </div>
            </div>

            {/* Recent Complaints */}
            {profile.recentComplaints.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">
                  Recent Complaints
                </h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {profile.recentComplaints.map((complaint) => (
                    <Link
                      key={complaint.id}
                      href={`/complaints/${complaint.id}`}
                      className="block p-2.5 rounded border border-border/50 hover:border-primary/50 hover:bg-surface-strong/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-mono text-muted-foreground">
                            {complaint.referenceNo}
                          </p>
                          <p className="text-sm font-medium text-foreground truncate">
                            {complaint.title}
                          </p>
                        </div>
                        <span className="text-xs px-2 py-1 rounded bg-primary/10 text-primary shrink-0">
                          {complaint.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Action Button */}
            <Button asChild className="w-full gap-2">
              <Link href={`/authority/tourists/${profile.id}`}>
                View Full Profile
                <ArrowSquareOut className="size-4" />
              </Link>
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

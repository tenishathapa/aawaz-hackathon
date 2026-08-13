"use client"

import { useState } from "react"
import { X, CircleNotch } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import type { LocationSafetyScore, Complaint } from "@/server/complaints"
import { getLocationDetails } from "@/actions/safety-scores.actions"
import { formatDistanceToNow } from "date-fns"

interface LocationDetailModalProps {
  location: LocationSafetyScore | null
  isOpen: boolean
  onClose: () => void
}

export function LocationDetailModal({
  location,
  isOpen,
  onClose,
}: LocationDetailModalProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const LIMIT = 5

  const handleOpenChange = async (open: boolean) => {
    if (open && location && complaints.length === 0) {
      await fetchComplaints(1)
    }
    if (!open) {
      onClose()
      setComplaints([])
      setPage(1)
      setTotal(0)
    }
  }

  const fetchComplaints = async (pageNum: number) => {
    if (!location) return

    setIsLoading(true)
    try {
      const formData = new FormData()
      formData.append("location", location.location)
      formData.append("page", String(pageNum))
      formData.append("limit", String(LIMIT))

      const result = await getLocationDetails(formData)
      if (result.success && result.data) {
        setComplaints(result.data.complaints)
        setTotal(result.data.total)
        setHasMore(result.data.hasMore)
        setPage(pageNum)
      } else {
        toast.error(result.error || "Failed to fetch complaints")
      }
    } catch (error) {
      console.error("Error fetching complaints:", error)
      toast.error("Failed to fetch complaints")
    } finally {
      setIsLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "bg-red-100 text-red-800"
      case "HIGH":
        return "bg-orange-100 text-orange-800"
      case "NORMAL":
        return "bg-yellow-100 text-yellow-800"
      case "LOW":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "RESOLVED":
        return "bg-green-50 text-green-700"
      case "CLOSED":
        return "bg-gray-50 text-gray-700"
      case "INVESTIGATION":
        return "bg-blue-50 text-blue-700"
      default:
        return "bg-amber-50 text-amber-700"
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{location?.location}</DialogTitle>
          <DialogDescription>
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold">Safety Rating:</span>
                <Badge variant="secondary" className="text-lg">
                  {location?.safetyRating.toFixed(1)} ⭐
                </Badge>
                <Badge
                  variant={
                    location?.riskLevel === "safe"
                      ? "default"
                      : location?.riskLevel === "moderate"
                        ? "secondary"
                        : "destructive"
                  }
                >
                  {location?.riskLevel.charAt(0).toUpperCase()}{location?.riskLevel.slice(1)}
                </Badge>
              </div>
              <p className="text-sm">
                Total Complaints: <span className="font-semibold">{location?.totalComplaints}</span>
                {" | "}
                Recent (30 days): <span className="font-semibold text-orange-600">{location?.recentComplaints}</span>
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>

        {/* Statistics */}
        {location && (
          <div className="grid grid-cols-2 gap-2 py-4 border-y">
            <div className="text-center p-3 bg-muted rounded">
              <p className="text-xs text-muted-foreground">Average Priority</p>
              <p className="font-semibold">{location.avgPriority}</p>
            </div>
            <div className="text-center p-3 bg-muted rounded">
              <p className="text-xs text-muted-foreground">Top Issue</p>
              <p className="font-semibold">
                {Object.entries(location.categories)
                  .sort(([, a], [, b]) => b - a)[0]?.[0]
                  .replace(/_/g, " ") || "N/A"}
              </p>
            </div>
          </div>
        )}

        {/* Complaints List */}
        <div className="space-y-3 py-4">
          <h3 className="font-semibold text-lg">Recent Complaints</h3>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <CircleNotch className="animate-spin" size={24} />
            </div>
          ) : complaints.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No complaints found</p>
          ) : (
            <>
              <div className="space-y-2">
                {complaints.map((complaint) => (
                  <div
                    key={complaint.id}
                    className={`p-3 rounded-lg border ${getStatusColor(complaint.status)}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{complaint.title}</p>
                        <p className="text-xs text-muted-foreground">{complaint.referenceNo}</p>
                      </div>
                      <div className="flex gap-1">
                        <Badge variant="outline" className={getPriorityColor(complaint.priority)}>
                          {complaint.priority}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-foreground/80 line-clamp-2 mb-2">{complaint.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {complaint.category.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {total > LIMIT && (
                <div className="flex items-center justify-between pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Showing {(page - 1) * LIMIT + 1} - {Math.min(page * LIMIT, total)} of {total}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchComplaints(page - 1)}
                      disabled={page === 1 || isLoading}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchComplaints(page + 1)}
                      disabled={!hasMore || isLoading}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

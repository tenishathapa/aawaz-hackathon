"use client"

import { Heart, MessageCircle, Share } from "@phosphor-icons/react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { PriorityBadge } from "@/components/ui/priority-badge"
import { StatusBadge } from "@/components/ui/status-badge"
import type { ComplaintStatus, Priority, ComplaintCategory } from "@/lib/constants"

export interface FeedComplaintCardProps {
  id: string
  referenceNo: string
  title: string
  description: string
  category: ComplaintCategory
  status: ComplaintStatus
  priority: Priority
  createdAt: Date
  evidenceCount: number
  requesterName: string // "Anonymous" or actual name depending on user role
  requesterLink?: string // Link to requester profile if user can view
  onRequesterClick?: () => void
}

export function FeedComplaintCard({
  id,
  referenceNo,
  title,
  description,
  category,
  status,
  priority,
  createdAt,
  evidenceCount,
  requesterName,
  requesterLink,
  onRequesterClick,
}: FeedComplaintCardProps) {
  const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: true })

  return (
    <Card className="overflow-hidden border-border/50 bg-surface transition duration-200 hover:border-border hover:shadow-md">
      {/* Header with requester info */}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-xs font-semibold text-primary">
                {requesterName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm text-foreground truncate">
                    {requesterLink ? (
                      <button
                        onClick={onRequesterClick}
                        className="text-primary hover:underline"
                      >
                        {requesterName}
                      </button>
                    ) : (
                      requesterName
                    )}
                  </p>
                  <span className="font-mono text-xs text-muted-foreground">
                    {referenceNo}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{timeAgo}</p>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      {/* Main content */}
      <CardContent className="pb-4 space-y-3">
        <div>
          <h3 className="text-base font-semibold text-foreground leading-snug">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-5 text-muted-foreground line-clamp-3">
            {description}
          </p>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 items-center">
          <Badge variant="outline" className="text-xs">
            {category}
          </Badge>
          <StatusBadge status={status} />
          <PriorityBadge priority={priority} />
          {evidenceCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {evidenceCount} evidence file{evidenceCount !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
      </CardContent>

      {/* Footer with action buttons */}
      <CardFooter className="border-t bg-surface-strong/30 pt-3 justify-between">
        <div className="flex gap-4 text-xs text-muted-foreground">
          <button className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
            <MessageCircle className="size-4" weight="duotone" />
            <span>Comment</span>
          </button>
          <button className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
            <Heart className="size-4" weight="duotone" />
            <span>Support</span>
          </button>
        </div>

        <Button asChild variant="ghost" size="sm" className="gap-2">
          <Link href={`/complaints/${id}`}>
            View Details
            <span className="text-xs">→</span>
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}

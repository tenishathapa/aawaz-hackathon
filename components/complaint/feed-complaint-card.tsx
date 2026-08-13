"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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
  previewImage?: string | null
  imageUrls?: string[]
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
  previewImage,
  imageUrls = [],
  requesterName,
  requesterLink,
  onRequesterClick,
}: FeedComplaintCardProps) {
  const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: true })
  const galleryImages = useMemo(
    () => (imageUrls.length > 0 ? imageUrls : previewImage ? [previewImage] : []),
    [imageUrls, previewImage],
  )
  const [isImageLoading, setIsImageLoading] = useState(galleryImages.length > 0)

  useEffect(() => {
    if (galleryImages.length === 0) return

    const preloadImages = galleryImages.map((src) => {
      const img = new window.Image()
      img.decoding = "async"
      img.src = src
      return new Promise<void>((resolve) => {
        img.onload = () => resolve()
        img.onerror = () => resolve()
      })
    })

    void Promise.all(preloadImages).finally(() => setIsImageLoading(false))
  }, [galleryImages])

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
      <CardContent className="space-y-3 pb-4">
        {galleryImages.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-border/60 bg-muted/20">
            <Carousel className="relative">
              <CarouselContent>
                {galleryImages.map((src, index) => (
                  <CarouselItem key={`${src}-${index}`} className="p-0">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-background">
                      {isImageLoading && (
                        <div className="absolute inset-0 animate-pulse bg-muted/60" />
                      )}

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`${title} ${index + 1}`}
                        loading="eager"
                        decoding="async"
                        onLoad={() => setIsImageLoading(false)}
                        onError={() => setIsImageLoading(false)}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {galleryImages.length > 1 && (
                <>
                  <CarouselPrevious className="left-2 h-8 w-8 rounded-full border-white/70 bg-black/30 text-white hover:bg-black/50" />
                  <CarouselNext className="right-2 h-8 w-8 rounded-full border-white/70 bg-black/30 text-white hover:bg-black/50" />
                  <div className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/40 px-2 py-1 text-[10px] text-white backdrop-blur-sm">
                    {galleryImages.length > 1 ? "Swipe" : "Image"}
                  </div>
                </>
              )}
            </Carousel>
          </div>
        )}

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
              {evidenceCount} image{evidenceCount !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
      </CardContent>

      <div className="flex items-center justify-end border-t bg-surface-strong/30 px-4 py-3">
        <Button asChild variant="ghost" size="sm" className="gap-2">
          <Link href={`/feed/complaints/${id}`}>
            View Details
            <span className="text-xs">→</span>
          </Link>
        </Button>
      </div>
    </Card>
  )
}

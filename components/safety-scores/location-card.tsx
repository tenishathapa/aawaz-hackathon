"use client"

import { Star, WarningCircle, CheckCircle, Bell } from "@phosphor-icons/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { LocationSafetyScore } from "@/server/complaints"
import { ComplaintCategory } from "@/lib/constants"

interface LocationCardProps {
  location: LocationSafetyScore
  onViewDetails?: (location: LocationSafetyScore) => void
}

export function LocationCard({ location, onViewDetails }: LocationCardProps) {
  const renderRatingStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} size={16} weight="fill" className="text-yellow-500" />,
        )
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative w-4 h-4">
            <Star size={16} className="text-gray-300" />
            <div className="absolute top-0 left-0 overflow-hidden w-2 h-4">
              <Star size={16} weight="fill" className="text-yellow-500" />
            </div>
          </div>,
        )
      } else {
        stars.push(
          <Star key={i} size={16} className="text-gray-300" />,
        )
      }
    }
    return stars
  }

  const getRiskIcon = () => {
    switch (location.riskLevel) {
      case "safe":
        return <CheckCircle size={20} className="text-green-500" weight="fill" />
      case "moderate":
        return <Bell size={20} className="text-yellow-500" weight="fill" />
      case "risky":
        return <WarningCircle size={20} className="text-red-500" weight="fill" />
    }
  }

  const getRiskColor = () => {
    switch (location.riskLevel) {
      case "safe":
        return "text-green-700 bg-green-50"
      case "moderate":
        return "text-yellow-700 bg-yellow-50"
      case "risky":
        return "text-red-700 bg-red-50"
    }
  }

  const topCategories = Object.entries(location.categories)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)

  return (
    <Card className={`hover:shadow-lg transition-shadow ${getRiskColor()}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-lg">{location.location}</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Coordinates: {location.lat.toFixed(2)}°, {location.lng.toFixed(2)}°
            </p>
          </div>
          {getRiskIcon()}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Safety Rating */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Safety Rating</span>
            <Badge variant={location.riskLevel === "safe" ? "default" : "secondary"}>
              {location.riskLevel.charAt(0).toUpperCase() + location.riskLevel.slice(1)}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">{renderRatingStars(location.safetyRating)}</div>
            <span className="text-lg font-bold">{location.safetyRating.toFixed(1)}</span>
          </div>
        </div>

        {/* Complaint Stats */}
        <div className="grid grid-cols-2 gap-2 py-2 border-y border-border/50">
          <div>
            <p className="text-xs text-muted-foreground">Total Complaints</p>
            <p className="text-xl font-bold">{location.totalComplaints}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Last 30 Days</p>
            <p className="text-xl font-bold text-orange-600">{location.recentComplaints}</p>
          </div>
        </div>

        {/* Top Categories */}
        {topCategories.length > 0 && (
          <div>
            <p className="text-xs font-semibold mb-2">Top Issues</p>
            <div className="flex flex-wrap gap-1">
              {topCategories.map(([category, count]) => (
                <Badge key={category} variant="outline" className="text-xs">
                  {category.replace(/_/g, " ")} ({count})
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* View Details Button */}
        <Button
          onClick={() => onViewDetails?.(location)}
          variant="default"
          size="sm"
          className="w-full mt-2"
        >
          View Details & Complaints
        </Button>
      </CardContent>
    </Card>
  )
}

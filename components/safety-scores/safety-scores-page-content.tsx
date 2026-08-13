"use client"

import { useEffect, useState, useCallback } from "react"
import { CircleNotch } from "@phosphor-icons/react"
import { toast } from "sonner"
import { SafetySearchBar, type SafetyFilters } from "@/components/safety-scores/safety-search-bar"
import { SafetyHeatmap } from "@/components/safety-scores/safety-heatmap"
import { LocationCard } from "@/components/safety-scores/location-card"
import { LocationDetailModal } from "@/components/safety-scores/location-detail-modal"
import { getSafetyScores } from "@/actions/safety-scores.actions"
import type { LocationSafetyScore } from "@/server/complaints"

export function SafetyScoresPageContent() {
  const [locations, setLocations] = useState<LocationSafetyScore[]>([])
  const [filteredLocations, setFilteredLocations] = useState<LocationSafetyScore[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState<LocationSafetyScore | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [currentFilters, setCurrentFilters] = useState<SafetyFilters | null>(null)

  // Load initial data
  useEffect(() => {
    loadSafetyScores()
  }, [])

  const loadSafetyScores = async (filters?: SafetyFilters) => {
    setIsLoading(true)
    try {
      const formData = new FormData()

      if (filters) {
        if (filters.categories.length > 0) {
          filters.categories.forEach((cat) => formData.append("categories", cat))
        }
        if (filters.startDate) formData.append("startDate", filters.startDate)
        if (filters.endDate) formData.append("endDate", filters.endDate)
        formData.append("minComplaints", String(filters.minComplaints))
        formData.append("ratingMin", String(filters.ratingMin))
        formData.append("ratingMax", String(filters.ratingMax))
      }

      const result = await getSafetyScores(formData)

      if (result.success && result.data) {
        setLocations(result.data)
        applySearchFilter(result.data, filters?.searchQuery || "")
      } else {
        toast.error(result.error || "Failed to load safety scores")
      }
    } catch (error) {
      console.error("Error loading safety scores:", error)
      toast.error("Failed to load safety scores")
    } finally {
      setIsLoading(false)
    }
  }

  const applySearchFilter = (data: LocationSafetyScore[], searchQuery: string) => {
    if (!searchQuery.trim()) {
      setFilteredLocations(data)
      return
    }

    const query = searchQuery.toLowerCase()
    const filtered = data.filter(
      (location) =>
        location.location.toLowerCase().includes(query) ||
        location.lat.toString().includes(query) ||
        location.lng.toString().includes(query),
    )
    setFilteredLocations(filtered)
  }

  const handleSearch = useCallback(
    (query: string) => {
      applySearchFilter(locations, query)
    },
    [locations],
  )

  const handleFilterChange = useCallback((filters: SafetyFilters) => {
    setCurrentFilters(filters)
    loadSafetyScores(filters)
  }, [])

  const handleLocationSelect = (location: LocationSafetyScore) => {
    setSelectedLocation(location)
    setShowDetailModal(true)
  }

  const stats = filteredLocations.length > 0
    ? {
        avgRating:
          (
            filteredLocations.reduce((sum, l) => sum + l.safetyRating, 0) /
            filteredLocations.length
          ).toFixed(1),
        safeCount: filteredLocations.filter((l) => l.riskLevel === "safe").length,
        moderateCount: filteredLocations.filter((l) => l.riskLevel === "moderate").length,
        riskyCount: filteredLocations.filter((l) => l.riskLevel === "risky").length,
      }
    : null

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Destination Safety Scores</h1>
        <p className="text-muted-foreground">
          Explore safety ratings for different locations based on complaint data. Make informed decisions about
          where to visit.
        </p>
      </div>

      {/* Search & Filters */}
      <SafetySearchBar onSearch={handleSearch} onFilterChange={handleFilterChange} isLoading={isLoading} />

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg border border-border bg-card">
            <p className="text-sm text-muted-foreground">Total Locations</p>
            <p className="text-2xl font-bold">{filteredLocations.length}</p>
          </div>
          <div className="p-4 rounded-lg border border-border bg-green-50">
            <p className="text-sm text-muted-foreground">Safe Locations</p>
            <p className="text-2xl font-bold text-green-700">{stats.safeCount}</p>
          </div>
          <div className="p-4 rounded-lg border border-border bg-yellow-50">
            <p className="text-sm text-muted-foreground">Moderate Risk</p>
            <p className="text-2xl font-bold text-yellow-700">{stats.moderateCount}</p>
          </div>
          <div className="p-4 rounded-lg border border-border bg-red-50">
            <p className="text-sm text-muted-foreground">High Risk</p>
            <p className="text-2xl font-bold text-red-700">{stats.riskyCount}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <CircleNotch className="animate-spin mb-4" size={32} />
          <p className="text-muted-foreground">Loading safety scores...</p>
        </div>
      ) : filteredLocations.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-2">No locations found matching your criteria.</p>
          <p className="text-sm text-muted-foreground">Try adjusting your filters or search query.</p>
        </div>
      ) : (
        <>
          {/* Heatmap */}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Safety Heatmap</h2>
            <SafetyHeatmap
              locations={filteredLocations}
              selectedLocation={selectedLocation || undefined}
              onLocationClick={handleLocationSelect}
            />
          </div>

          {/* Location Cards Grid */}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">
              Locations ({filteredLocations.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLocations.map((location) => (
                <LocationCard
                  key={`${location.location}-${location.lat}-${location.lng}`}
                  location={location}
                  onViewDetails={handleLocationSelect}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* Detail Modal */}
      <LocationDetailModal
        location={selectedLocation}
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
      />
    </div>
  )
}

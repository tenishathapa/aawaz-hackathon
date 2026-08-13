"use client"

import { useState, useCallback } from "react"
import { Search, MagnifyingGlass, FunnelSimple, X } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ComplaintCategory, COMPLAINT_CATEGORY_LABELS } from "@/lib/constants"

interface SafetySearchBarProps {
  onSearch: (query: string) => void
  onFilterChange: (filters: SafetyFilters) => void
  isLoading?: boolean
}

export interface SafetyFilters {
  searchQuery: string
  ratingMin: number
  ratingMax: number
  categories: string[]
  startDate?: string
  endDate?: string
  minComplaints: number
}

export function SafetySearchBar({ onSearch, onFilterChange, isLoading }: SafetySearchBarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [ratingMin, setRatingMin] = useState(1)
  const [ratingMax, setRatingMax] = useState(5)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [minComplaints, setMinComplaints] = useState(0)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      onSearch(searchQuery)
    },
    [searchQuery, onSearch],
  )

  const handleApplyFilters = useCallback(() => {
    onFilterChange({
      searchQuery,
      ratingMin,
      ratingMax,
      categories: selectedCategories,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      minComplaints,
    })
    setShowFilters(false)
  }, [searchQuery, ratingMin, ratingMax, selectedCategories, minComplaints, startDate, endDate, onFilterChange])

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  const handleResetFilters = () => {
    setRatingMin(1)
    setRatingMax(5)
    setSelectedCategories([])
    setMinComplaints(0)
    setStartDate("")
    setEndDate("")
    setSearchQuery("")
  }

  const activeFilterCount =
    (ratingMin > 1 || ratingMax < 5 ? 1 : 0) +
    (selectedCategories.length > 0 ? 1 : 0) +
    (minComplaints > 0 ? 1 : 0) +
    (startDate || endDate ? 1 : 0)

  return (
    <div className="w-full">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input
            type="text"
            placeholder="Search for a location, city, or area..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={isLoading}
            className="pl-10"
          />
        </div>
        <Button type="submit" disabled={isLoading}>
          Search
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="relative"
        >
          <FunnelSimple size={20} />
          {activeFilterCount > 0 && (
            <Badge variant="destructive" className="absolute -right-2 -top-2 size-5 p-0 flex items-center justify-center">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </form>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mt-4 rounded-lg border border-border bg-muted/50 p-4">
          <div className="space-y-6">
            {/* Rating Slider */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-semibold">Safety Rating</label>
                <Badge variant="secondary">
                  {ratingMin} - {ratingMax} stars
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground">Min</label>
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      step="0.5"
                      value={ratingMin}
                      onChange={(e) => setRatingMin(Math.min(5, Math.max(1, parseFloat(e.target.value))))}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground">Max</label>
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      step="0.5"
                      value={ratingMax}
                      onChange={(e) => setRatingMax(Math.min(5, Math.max(1, parseFloat(e.target.value))))}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Complaint Category Filter */}
            <div>
              <label className="mb-3 block text-sm font-semibold">Complaint Categories</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(ComplaintCategory).map(([key, value]) => (
                  <Button
                    key={value}
                    type="button"
                    variant={selectedCategories.includes(value) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleCategoryToggle(value)}
                    className="justify-start text-xs"
                  >
                    {COMPLAINT_CATEGORY_LABELS[value as keyof typeof COMPLAINT_CATEGORY_LABELS] || key.replace(/_/g, " ")}
                  </Button>
                ))}
              </div>
            </div>

            {/* Minimum Complaints */}
            <div>
              <label className="mb-3 block text-sm font-semibold">
                Minimum Complaints: {minComplaints}
              </label>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={minComplaints}
                onChange={(e) => setMinComplaints(Number(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Date Range */}
            <div>
              <label className="mb-3 block text-sm font-semibold">Date Range</label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  placeholder="Start date"
                />
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  placeholder="End date"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button onClick={handleApplyFilters} className="flex-1">
                Apply Filters
              </Button>
              <Button variant="ghost" onClick={handleResetFilters} className="flex-1">
                Reset
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

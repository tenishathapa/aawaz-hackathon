"use client"

import { useEffect, useRef } from "react"
import "leaflet/dist/leaflet.css"
import type { LocationSafetyScore } from "@/server/complaints"

interface SafetyHeatmapProps {
  locations: LocationSafetyScore[]
  selectedLocation?: LocationSafetyScore
  onLocationClick?: (location: LocationSafetyScore) => void
}

export function SafetyHeatmap({
  locations,
  selectedLocation,
  onLocationClick,
}: SafetyHeatmapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const heatLayerRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])

  useEffect(() => {
    if (!mapContainerRef.current) return

    // Dynamically import Leaflet to avoid window is not defined on server
    const initializeMap = async () => {
      const L = (await import("leaflet")).default
      await import("leaflet.heat")

      // Initialize map centered on Nepal
      if (!mapRef.current) {
        mapRef.current = L.map(mapContainerRef.current!).setView([28.3949, 84.124], 7)

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(mapRef.current)
      }

      // Clear existing markers
      markersRef.current.forEach((marker) => marker.remove())
      markersRef.current = []

      // Remove existing heat layer
      if (heatLayerRef.current) {
        mapRef.current.removeLayer(heatLayerRef.current)
      }

      if (locations.length === 0) {
        return
      }

      // Prepare data for heatmap
      const heatData = locations.map((loc) => [
        loc.lat,
        loc.lng,
        (6 - loc.safetyRating) / 5, // Invert: risky = high intensity
      ]) as [number, number, number][]

      const heatLayer = (L as unknown as {
        heatLayer: (points: [number, number, number][], options: Record<string, unknown>) => {
          addTo: (map: unknown) => unknown
        }
      }).heatLayer

      // Add heat layer
      heatLayerRef.current = heatLayer(heatData, {
        radius: 40,
        blur: 25,
        maxZoom: 1,
        gradient: {
          0.0: "#2ecc71", // Green - safe
          0.5: "#f39c12", // Yellow - moderate
          1.0: "#e74c3c", // Red - risky
        },
      }).addTo(mapRef.current)

      // Add markers for each location
      locations.forEach((location) => {
        const iconColor = location.riskLevel === "safe"
          ? "#2ecc71"
          : location.riskLevel === "moderate"
            ? "#f39c12"
            : "#e74c3c"

        const marker = L.marker([location.lat, location.lng], {
          icon: L.divIcon({
            html: `
              <div class="flex items-center justify-center w-8 h-8 rounded-full font-bold text-white cursor-pointer hover:scale-110 transition-transform"
                style="background-color: ${iconColor}; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
              ${location.safetyRating.toFixed(1)}
            </div>
          `,
          iconSize: [32, 32],
          className: "location-marker",
        }),
      })
        .bindPopup(
          `
          <div class="font-semibold">${location.location}</div>
          <div class="text-sm">Rating: ${location.safetyRating.toFixed(1)} ⭐</div>
          <div class="text-sm">Complaints: ${location.totalComplaints}</div>
        `,
        )
        .on("click", () => onLocationClick?.(location))
        .addTo(mapRef.current)

      markersRef.current.push(marker)
      })

      // Fit bounds if there are locations
      if (locations.length > 0) {
        const bounds = L.latLngBounds(
          locations.map((l) => [l.lat, l.lng] as [number, number]),
        )
        mapRef.current.fitBounds(bounds, { padding: [50, 50] })
      }

      // Highlight selected location
      if (selectedLocation && mapRef.current) {
        mapRef.current.setView([selectedLocation.lat, selectedLocation.lng], 12)
      }
    }

    initializeMap().catch((err) => console.error("Failed to initialize map:", err))
  }, [locations, selectedLocation, onLocationClick])

  return (
    <div
      ref={mapContainerRef}
      className="w-full h-[500px] rounded-lg border border-border shadow-md"
      style={{ minHeight: "500px" }}
    />
  )
}

"use server"

import { z } from "zod"
import { getSafetyScoresForAllLocations, getComplaintsByLocation, type LocationSafetyScore, type Complaint } from "@/server/complaints"
import { ComplaintCategory, ComplaintStatus } from "@/lib/constants"

const safetyFiltersSchema = z.object({
  categories: z.array(z.string()).optional(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  minComplaints: z.number().optional().default(0),
  ratingMin: z.number().optional().default(1),
  ratingMax: z.number().optional().default(5),
})

const locationDetailsSchema = z.object({
  location: z.string().min(1, "Location name required"),
  page: z.number().optional().default(1),
  limit: z.number().optional().default(10),
  categories: z.array(z.string()).optional(),
  statuses: z.array(z.string()).optional(),
})

/**
 * Get all safety scores for locations with filters
 */
export async function getSafetyScores(
  formData: FormData,
): Promise<{
  success: boolean
  data?: LocationSafetyScore[]
  error?: string
}> {
  try {
    const parsed = safetyFiltersSchema.safeParse({
      categories: formData.getAll("categories") || undefined,
      startDate: formData.get("startDate") || null,
      endDate: formData.get("endDate") || null,
      minComplaints: formData.get("minComplaints") ? Number(formData.get("minComplaints")) : undefined,
      ratingMin: formData.get("ratingMin") ? Number(formData.get("ratingMin")) : undefined,
      ratingMax: formData.get("ratingMax") ? Number(formData.get("ratingMax")) : undefined,
    })

    if (!parsed.success) {
      return { success: false, error: "Invalid filter parameters" }
    }

    const filters = parsed.data

    // Convert date strings to Date objects
    const serverFilters: Parameters<typeof getSafetyScoresForAllLocations>[0] = {
      category: (filters.categories || []) as ComplaintCategory[],
      startDate: filters.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters.endDate ? new Date(filters.endDate) : undefined,
      minComplaints: filters.minComplaints || undefined,
    }

    let scores = await getSafetyScoresForAllLocations(serverFilters)

    // Apply rating filter on client side (as it's calculated)
    scores = scores.filter((s) => s.safetyRating >= filters.ratingMin && s.safetyRating <= filters.ratingMax)

    return { success: true, data: scores }
  } catch (error) {
    console.error("[getSafetyScores] Error:", error)
    return { success: false, error: "Failed to fetch safety scores" }
  }
}

/**
 * Get detailed complaints for a specific location
 */
export async function getLocationDetails(
  formData: FormData,
): Promise<{
  success: boolean
  data?: {
    complaints: Complaint[]
    total: number
    page: number
    hasMore: boolean
  }
  error?: string
}> {
  try {
    const parsed = locationDetailsSchema.safeParse({
      location: formData.get("location"),
      page: formData.get("page") ? Number(formData.get("page")) : undefined,
      limit: formData.get("limit") ? Number(formData.get("limit")) : undefined,
      categories: formData.getAll("categories") || undefined,
      statuses: formData.getAll("statuses") || undefined,
    })

    if (!parsed.success) {
      return { success: false, error: "Invalid parameters" }
    }

    const { location, page, limit, categories, statuses } = parsed.data

    const result = await getComplaintsByLocation(
      location,
      {
        category: (categories || []) as ComplaintCategory[],
        status: (statuses || []) as ComplaintStatus[],
      },
      page,
      limit,
    )

    return {
      success: true,
      data: {
        complaints: result.complaints,
        total: result.total,
        page,
        hasMore: (page - 1) * limit + limit < result.total,
      },
    }
  } catch (error) {
    console.error("[getLocationDetails] Error:", error)
    return { success: false, error: "Failed to fetch location details" }
  }
}

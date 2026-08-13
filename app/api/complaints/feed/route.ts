import { getPublicComplaintFeed } from "@/server/complaints"
import { ComplaintCategory, ComplaintStatus } from "@/lib/constants"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)

    const page = parseInt(searchParams.get("page") || "1", 10)
    const limit = parseInt(searchParams.get("limit") || "10", 10)
    const category = searchParams.get("category") as ComplaintCategory | null
    const status = searchParams.get("status")

    // Validate pagination params
    if (page < 1 || limit < 1 || limit > 100) {
      return Response.json(
        { error: "Invalid pagination parameters" },
        { status: 400 }
      )
    }

    const filters: {
      category?: ComplaintCategory
      status?: ComplaintStatus[]
    } = {}

    if (category) {
      filters.category = category
    }

    if (status) {
      const statuses = status.split(",").filter((s) => s.trim()) as ComplaintStatus[]
      if (statuses.length > 0) {
        filters.status = statuses
      }
    }

    const result = await getPublicComplaintFeed(page, limit, filters)

    return Response.json(result)
  } catch (error) {
    console.error("[API:complaints/feed] Error:", error)
    return Response.json(
      { error: "Failed to fetch complaints" },
      { status: 500 }
    )
  }
}

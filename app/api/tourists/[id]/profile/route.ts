import { getSession } from "@/lib/session"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await getSession()

    // Only authorities can view tourist profiles
    if (!session || session.role !== "AUTHORITY") {
      return Response.json(
        { error: "Unauthorized" },
        { status: 403 }
      )
    }

    const touristId = id

    // Verify tourist exists
    const tourist = await prisma.user.findUnique({
      where: { id: touristId },
      select: {
        id: true,
        displayName: true,
        email: true,
      },
    })

    if (!tourist) {
      return Response.json(
        { error: "Tourist not found" },
        { status: 404 }
      )
    }

    // Get complaint count
    const complaintCount = await prisma.complaint.count({
      where: { touristId },
    })

    // Get recent complaints
    const recentComplaints = await prisma.complaint.findMany({
      where: { touristId },
      select: {
        id: true,
        referenceNo: true,
        title: true,
        status: true,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    })

    return Response.json({
      id: tourist.id,
      displayName: tourist.displayName,
      email: tourist.email,
      complaintCount,
      recentComplaints: recentComplaints.map((c) => ({
        id: c.id,
        referenceNo: c.referenceNo,
        title: c.title,
        status: c.status,
      })),
    })
  } catch (error) {
    console.error("[API:tourists/:id/profile] Error:", error)
    return Response.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    )
  }
}

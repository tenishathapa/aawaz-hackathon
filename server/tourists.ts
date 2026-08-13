import { prisma } from "@/lib/prisma"
import {
  type ComplaintCategory,
  type ComplaintStatus,
  type Priority,
} from "@/lib/constants"

export interface TouristProfileComplaint {
  id: string
  referenceNo: string
  title: string
  category: ComplaintCategory
  status: ComplaintStatus
  priority: Priority
  assignedToId: string | null
  assignedToType: string | null
  createdAt: Date
}

export interface TouristProfileView {
  id: string
  displayName: string
  email: string
  loginId: string | null
  createdAt: Date
  profile: {
    status: "PENDING" | "APPROVED" | "REJECTED"
    documentType: string
    rejectionReason: string | null
  } | null
  complaintCount: number
  complaints: TouristProfileComplaint[]
}

export async function getTouristProfile(
  touristId: string,
): Promise<TouristProfileView | null> {
  const [tourist, complaintCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: touristId },
      select: {
        id: true,
        role: true,
        displayName: true,
        email: true,
        loginId: true,
        createdAt: true,
        touristProfile: {
          select: {
            status: true,
            documentType: true,
            rejectionReason: true,
          },
        },
        complaints: {
          orderBy: { createdAt: "desc" },
          take: 20,
          select: {
            id: true,
            referenceNo: true,
            title: true,
            category: true,
            status: true,
            priority: true,
            assignedToId: true,
            createdAt: true,
            assignedTo: {
              select: {
                authorityProfile: {
                  select: { authorityType: true },
                },
              },
            },
          },
        },
      },
    }),
    prisma.complaint.count({ where: { touristId } }),
  ])

  if (!tourist || tourist.role !== "TOURIST") {
    return null
  }

  return {
    id: tourist.id,
    displayName: tourist.displayName,
    email: tourist.email,
    loginId: tourist.loginId,
    createdAt: tourist.createdAt,
    profile: tourist.touristProfile,
    complaintCount,
    complaints: tourist.complaints.map((complaint) => ({
      id: complaint.id,
      referenceNo: complaint.referenceNo,
      title: complaint.title,
      category: complaint.category,
      status: complaint.status,
      priority: complaint.priority,
      assignedToId: complaint.assignedToId,
      assignedToType:
        complaint.assignedTo?.authorityProfile?.authorityType ?? null,
      createdAt: complaint.createdAt,
    })),
  }
}

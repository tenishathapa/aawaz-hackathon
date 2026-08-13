import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  CalendarBlank,
  EnvelopeSimple,
  IdentificationCard,
  ShieldCheck,
  UserCircle,
} from "@phosphor-icons/react/dist/ssr"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PriorityBadge } from "@/components/ui/priority-badge"
import { StatusBadge } from "@/components/ui/status-badge"
import { getSession } from "@/lib/session"
import {
  AUTHORITY_TYPE_LABELS,
  COMPLAINT_CATEGORY_LABELS,
  REGISTRATION_STATUS_LABELS,
  type RegistrationStatus,
} from "@/lib/constants"
import { getTouristProfile } from "@/server/tourists"

interface TouristProfilePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: TouristProfilePageProps): Promise<Metadata> {
  const { id } = await params
  return {
    title: `Tourist Profile | Awaaz`,
    description: `Verification and complaint history for tourist ${id}.`,
  }
}

function getInitials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

const REGISTRATION_BADGE_VARIANT: Record<
  RegistrationStatus,
  "secondary" | "default" | "destructive"
> = {
  PENDING: "secondary",
  APPROVED: "default",
  REJECTED: "destructive",
}

export default async function TouristProfilePage({
  params,
}: TouristProfilePageProps) {
  const { id } = await params
  const [session, tourist] = await Promise.all([
    getSession(),
    getTouristProfile(id),
  ])

  if (
    !session ||
    (session.role !== "AUTHORITY" && session.role !== "ADMIN") ||
    !tourist
  ) {
    notFound()
  }

  const isAdmin = session.role === "ADMIN"
  const canOpenComplaint = (assignedToId: string | null): boolean =>
    isAdmin || assignedToId === session.userId

  const resolvedCount = tourist.complaints.filter(
    (complaint) =>
      complaint.status === "RESOLVED" || complaint.status === "CLOSED",
  ).length

  return (
    <div className="space-y-6">
      <Link
        href={isAdmin ? "/admin/complaints" : "/authority/complaints"}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back to complaints
      </Link>

      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar size="lg" className="size-14">
            <AvatarFallback className="text-lg">
              {getInitials(tourist.displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                {tourist.displayName}
              </h1>
              <Badge variant="outline">Tourist</Badge>
              {tourist.profile ? (
                <Badge variant={REGISTRATION_BADGE_VARIANT[tourist.profile.status]}>
                  {REGISTRATION_STATUS_LABELS[tourist.profile.status]}
                </Badge>
              ) : null}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <EnvelopeSimple size={15} />
                {tourist.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlank size={15} />
                Member since{" "}
                {tourist.createdAt.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="bg-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCircle size={18} className="text-primary" />
              Complaint history
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tourist.complaints.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm text-foreground">
                  <thead className="border-b text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Routed to</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {tourist.complaints.map((complaint) => (
                      <tr
                        key={complaint.id}
                        className="hover:bg-surface-strong/30"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold">
                          {complaint.referenceNo}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{complaint.title}</p>
                          <span className="text-[10px] text-muted-foreground">
                            {COMPLAINT_CATEGORY_LABELS[complaint.category]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={complaint.status} />
                        </td>
                        <td className="px-4 py-3">
                          <PriorityBadge priority={complaint.priority} />
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {complaint.assignedToType
                            ? (AUTHORITY_TYPE_LABELS[
                                complaint.assignedToType as keyof typeof AUTHORITY_TYPE_LABELS
                              ] ?? complaint.assignedToType)
                            : "Unassigned"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          {canOpenComplaint(complaint.assignedToId) ? (
                            <Link
                              href={
                                isAdmin
                                  ? `/admin/complaints/${complaint.id}`
                                  : `/authority/complaints/${complaint.id}`
                              }
                              className="text-xs font-semibold text-primary hover:underline"
                            >
                              View
                            </Link>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Restricted
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                This tourist has not filed any complaints yet.
              </p>
            )}
          </CardContent>
        </Card>

        <aside className="space-y-6">
          <Card className="bg-surface">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-primary" />
                Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {tourist.profile ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      Registration
                    </span>
                    <Badge
                      variant={REGISTRATION_BADGE_VARIANT[tourist.profile.status]}
                    >
                      {REGISTRATION_STATUS_LABELS[tourist.profile.status]}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      Identity document
                    </span>
                    <span className="font-medium text-foreground">
                      {tourist.profile.documentType}
                    </span>
                  </div>
                  {tourist.profile.status === "REJECTED" &&
                    tourist.profile.rejectionReason && (
                      <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                        {tourist.profile.rejectionReason}
                      </div>
                    )}
                </>
              ) : (
                <p className="text-muted-foreground">
                  No identity document submitted.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-surface">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IdentificationCard size={18} className="text-primary" />
                Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-2xl font-bold tracking-tight">
                  {tourist.complaintCount}
                </p>
                <p className="text-xs text-muted-foreground">
                  Total complaints
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight">
                  {resolvedCount}
                </p>
                <p className="text-xs text-muted-foreground">Resolved or closed</p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

import { notFound } from "next/navigation"
import { Heart, ChatCircle, MapPin, Calendar } from "@phosphor-icons/react/dist/ssr"
import Link from "next/link"
import { formatDistanceToNow, format } from "date-fns"

import { getComplaintById } from "@/server/complaints"
import { getSession } from "@/lib/session"
import { Navbar } from "@/components/layout/navbar"
import { PageShell } from "@/components/layout/page-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { PriorityBadge } from "@/components/ui/priority-badge"
import { StatusBadge } from "@/components/ui/status-badge"

export const metadata = {
  title: "Complaint Details | Awaaz",
}

export default async function ComplaintViewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getSession()
  const complaint = await getComplaintById(id)

  if (!complaint) {
    notFound()
  }

  const canViewRequesterName = session?.role === "AUTHORITY"
  const requesterName = canViewRequesterName
    ? complaint.tourist?.displayName
    : "Anonymous"

  const timeAgo = formatDistanceToNow(new Date(complaint.createdAt), {
    addSuffix: true,
  })

  const incidentDate = format(new Date(complaint.incidentDate), "MMMM d, yyyy")

  return (
    <>
      <Navbar />
      <PageShell>
        <div className="max-w-3xl mx-auto">
          {/* Back Button */}
          <div className="mb-6">
            <Button asChild variant="ghost" className="gap-2">
              <Link href="/">← Back to feed</Link>
            </Button>
          </div>

          {/* Main Card */}
          <Card className="overflow-hidden border-border/70 bg-surface shadow-lg">
            {/* Header */}
            <CardHeader className="pb-4 space-y-4">
              {/* Reference and Badges */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-medium text-muted-foreground">
                    {complaint.referenceNo}
                  </span>
                  <Badge variant="outline">{complaint.category}</Badge>
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                </div>
              </div>

              {/* Title */}
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  {complaint.title}
                </h1>
              </div>

              {/* Requester Info */}
              <div className="flex items-center gap-3 pt-2 border-t">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-sm font-semibold text-primary">
                  {requesterName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{requesterName}</p>
                  {canViewRequesterName && complaint.tourist?.email && (
                    <p className="text-xs text-muted-foreground">
                      {complaint.tourist.email}
                    </p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{timeAgo}</p>
              </div>
            </CardHeader>

            {/* Description */}
            <CardContent className="space-y-6 py-6 border-t border-border/50">
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-3">
                  Description
                </h2>
                <p className="text-base leading-7 text-muted-foreground whitespace-pre-wrap">
                  {complaint.description}
                </p>
              </div>

              {/* Incident Details */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-surface-strong/50 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="size-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      Incident Date
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{incidentDate}</p>
                </div>

                {complaint.locationLabel && (
                  <div className="rounded-lg bg-surface-strong/50 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="size-4 text-primary" />
                      <span className="text-sm font-semibold text-foreground">
                        Location
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {complaint.locationLabel}
                    </p>
                  </div>
                )}
              </div>

              {/* Evidence Section */}
              {complaint.evidence && complaint.evidence.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-3">
                    Evidence ({complaint.evidence.length} file
                    {complaint.evidence.length !== 1 ? "s" : ""})
                  </h2>
                  <div className="space-y-2">
                    {complaint.evidence.map((evidence) => {
                      const fileName =
                        evidence.storageKey.split("/").pop() || evidence.storageKey

                      return (
                        <a
                          key={evidence.id}
                          href={evidence.storageKey}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-3 rounded-lg border border-border/50 bg-background/50 p-3 transition hover:border-primary/30 hover:bg-surface"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/10 text-xs font-semibold text-primary">
                            📎
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">
                              {fileName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {evidence.mimeType}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-primary">
                            Open
                          </span>
                        </a>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Status Timeline */}
              {complaint.statusEvents && complaint.statusEvents.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-3">
                    Status Updates
                  </h2>
                  <div className="space-y-3">
                    {complaint.statusEvents.map((event, idx) => (
                      <div
                        key={event.id}
                        className="flex gap-4 pb-3"
                        style={{
                          borderLeft:
                            idx !== complaint.statusEvents!.length - 1
                              ? "2px solid var(--color-border)"
                              : "none",
                          paddingLeft: "12px",
                        }}
                      >
                        <div className="h-6 w-6 rounded-full bg-primary flex-shrink-0 mt-1"></div>
                        <div className="flex-1 pt-0.5">
                          <p className="text-sm font-semibold text-foreground">
                            {event.status}
                          </p>
                          {event.note && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {event.note}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(
                              new Date(event.createdAt),
                              "MMM d, yyyy • h:mm a"
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Authority Assignment */}
              {complaint.assignedTo && (
                <div className="rounded-lg bg-accent/10 border border-accent/20 p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-2">
                    Assigned Authority
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {complaint.assignedTo.displayName}
                  </p>
                </div>
              )}
            </CardContent>

            {/* Footer */}
            <CardFooter className="border-t bg-surface-strong/30 pt-4 justify-between">
              <div className="flex gap-4 text-muted-foreground">
                <button className="inline-flex items-center gap-1.5 text-sm hover:text-foreground transition-colors">
                  <ChatCircle className="size-4" weight="duotone" />
                  <span>Comment</span>
                </button>
                <button className="inline-flex items-center gap-1.5 text-sm hover:text-foreground transition-colors">
                  <Heart className="size-4" weight="duotone" />
                  <span>Support</span>
                </button>
              </div>

              {session && (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/dashboard/complaints/${complaint.id}`}>
                    View in Dashboard
                  </Link>
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* Related Complaints Section */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-foreground mb-6">
              Other Complaints in This Category
            </h2>
            <div className="text-center py-8 rounded-lg border border-border/50 bg-surface-strong/30">
              <p className="text-sm text-muted-foreground">
                Similar complaints will appear here
              </p>
              <Button asChild variant="outline" className="mt-4">
                <Link href="/">Browse all complaints</Link>
              </Button>
            </div>
          </div>
        </div>
      </PageShell>
    </>
  )
}

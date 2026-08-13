import type { Metadata } from "next"
import { StatusBadge } from "@/components/ui/status-badge"
import { PriorityBadge } from "@/components/ui/priority-badge"
import { getSession } from "@/lib/session"
import { getAllComplaints } from "@/server/complaints"
import { COMPLAINT_CATEGORY_LABELS } from "@/lib/constants"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "All Complaints | Awaaz",
  description: "Global complaint directory.",
}

export default async function AdminAllComplaintsPage() {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") notFound()

  const { complaints } = await getAllComplaints({}, 1, 50)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Global Complaints Directory</h1>
        <p className="text-sm text-muted-foreground">
          Admin portal view with access to modify assignments or escalate complaints across all departments.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-foreground">
            <thead className="border-b bg-surface-strong/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-3">Reference</th>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Reporter</th>
                <th className="px-6 py-3">Assigned Authority</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">AI Triage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {complaints.map((item) => (
                <tr key={item.id} className="hover:bg-surface-strong/30">
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold">
                    {item.referenceNo}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium">{item.title}</p>
                    <span className="text-[10px] text-muted-foreground">
                      {COMPLAINT_CATEGORY_LABELS[item.category] ?? item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">{item.tourist?.displayName ?? "Tourist"}</td>
                  <td className="px-6 py-4">{item.assignedTo?.displayName ?? "Unassigned"}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-6 py-4">
                    <PriorityBadge priority={item.priority} />
                  </td>
                  <td className="px-6 py-4">
                    {item.aiCategory ? (
                      <span className="text-xs font-medium text-foreground">{item.aiCategory}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">Pending</span>
                    )}
                  </td>
                </tr>
              ))}
              {!complaints.length ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-muted-foreground">
                    No complaints found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

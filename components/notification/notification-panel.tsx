"use client"

import { useEffect, useState } from "react"
import { useNotifications } from "@/hooks/useNotifications"
import { usePushNotifications } from "@/hooks/usePushNotifications"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  CRITICAL_PUSH_NOTIFICATION_TYPES,
  NOTIFICATION_TYPE_LABELS,
  type NotificationType,
} from "@/lib/constants"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type NotificationPanelProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function NotificationPanel({ open, onOpenChange }: NotificationPanelProps) {
  const { notifications, loading, markRead, markAllRead } = useNotifications()
  const {
    isSupported,
    isEnabled,
    loading: pushLoading,
    error: pushError,
    enable,
    disable,
    sendPublicTest,
  } = usePushNotifications()
  const [prefLoading, setPrefLoading] = useState(false)
  const [prefError, setPrefError] = useState<string | null>(null)
  const [prefs, setPrefs] = useState<Record<NotificationType, boolean> | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (!open || !isSupported || !isEnabled) return

    const loadPrefs = async () => {
      setPrefLoading(true)
      setPrefError(null)
      try {
        const res = await fetch("/api/push/preferences", { method: "GET" })
        if (!res.ok) {
          setPrefError("Failed to load push preferences.")
          setPrefLoading(false)
          return
        }

        const data = (await res.json()) as {
          preferences?: Array<{ type: NotificationType; enabled: boolean }>
        }

        if (!data.preferences) {
          setPrefError("Failed to load push preferences.")
          setPrefLoading(false)
          return
        }

        const mapped = Object.fromEntries(
          data.preferences.map((item) => [item.type, item.enabled]),
        ) as Record<NotificationType, boolean>

        setPrefs(mapped)
      } catch {
        setPrefError("Failed to load push preferences.")
      } finally {
        setPrefLoading(false)
      }
    }

    void loadPrefs()
  }, [open, isSupported, isEnabled])

  const handleNotificationClick = async (n: { id: string; complaintId: string | null; isRead: boolean }) => {
    if (!n.isRead) await markRead(n.id)
    if (n.complaintId) {
      onOpenChange(false)
      router.push(`/dashboard/complaints/${n.complaintId}`)
    }
  }

  const handleTogglePref = async (type: NotificationType, enabled: boolean) => {
    setPrefs((prev) => (prev ? { ...prev, [type]: enabled } : prev))
    setPrefError(null)

    const res = await fetch("/api/push/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, enabled }),
    })

    if (!res.ok) {
      setPrefs((prev) => (prev ? { ...prev, [type]: !enabled } : prev))
      setPrefError("Failed to save preference. Please try again.")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto bg-surface px-6 sm:max-w-md">
        <SheetHeader className="px-0 pt-2 pb-4">
          <SheetTitle className="text-lg">Notifications</SheetTitle>
          <SheetDescription className="text-sm leading-5">
            Live updates from complaint status changes and authority replies.
          </SheetDescription>
        </SheetHeader>
        <div className="mb-6 border-b border-border pb-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Push alerts only for critical events (assignment, escalation, evidence requests, resolutions).
            </p>
            {isSupported ? (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (isEnabled) {
                      void disable()
                    } else {
                      void enable()
                    }
                  }}
                  disabled={pushLoading}
                >
                  {isEnabled ? "Disable push" : "Enable push"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void sendPublicTest()
                  }}
                  disabled={pushLoading || !isEnabled}
                >
                  Test push
                </Button>
              </div>
            ) : null}
          </div>
          {pushError ? (
            <p className="mb-3 text-xs text-destructive">{pushError}</p>
          ) : null}
          {isSupported && isEnabled ? (
            <div className="mb-3 space-y-2 rounded-md border border-border p-3">
              <p className="text-xs font-semibold text-foreground">Critical push categories</p>
              {prefLoading ? (
                <p className="text-xs text-muted-foreground">Loading preferences...</p>
              ) : (
                CRITICAL_PUSH_NOTIFICATION_TYPES.map((type) => (
                  <div key={type} className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">{NOTIFICATION_TYPE_LABELS[type]}</span>
                    <Switch
                      size="sm"
                      checked={prefs?.[type] ?? true}
                      onCheckedChange={(checked) => {
                        void handleTogglePref(type, checked)
                      }}
                      disabled={pushLoading}
                      aria-label={`Toggle ${NOTIFICATION_TYPE_LABELS[type]} push alerts`}
                    />
                  </div>
                ))
              )}
              {prefError ? <p className="text-xs text-destructive">{prefError}</p> : null}
            </div>
          ) : null}
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={markAllRead}>
              Mark all as read
            </Button>
          </div>
        </div>
        <div className="divide-y divide-border">
          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading...</p>
          ) : notifications.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">No notifications yet.</p>
          ) : (
            notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                className="flex w-full gap-4 px-0 py-5 text-left transition hover:bg-surface-strong/30"
                onClick={() => handleNotificationClick({ id: notification.id, complaintId: notification.complaintId, isRead: notification.isRead })}
              >
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-semibold leading-snug">{notification.title}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {notification.body}
                  </p>
                  <p className="text-xs text-muted-foreground/70">
                    {timeAgo(notification.createdAt)}
                  </p>
                </div>
                {!notification.isRead && (
                  <div className="flex items-start pt-1.5">
                    <div className="size-2.5 rounded-full bg-primary" />
                  </div>
                )}
              </button>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

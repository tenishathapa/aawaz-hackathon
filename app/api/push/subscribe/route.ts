import { NextRequest } from "next/server"

import { savePushSubscription } from "@/lib/push-notifications"
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token"

export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const session = await verifySessionToken(token)
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = (await req.json()) as { subscription?: unknown }
    const saved = await savePushSubscription(session.userId, body.subscription)

    if (!saved) {
      return Response.json(
        { error: "Push subscription unavailable. Check VAPID configuration." },
        { status: 400 },
      )
    }

    return Response.json({ success: true })
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }
}

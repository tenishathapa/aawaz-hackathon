import { NextRequest } from "next/server"

import {
  CRITICAL_PUSH_NOTIFICATION_TYPES,
  type NotificationType,
} from "@/lib/constants"
import { getPushPreferences, setPushPreference } from "@/lib/push-notifications"
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token"

export const dynamic = "force-dynamic"

async function getSessionUserId(req: NextRequest): Promise<string | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null

  const session = await verifySessionToken(token)
  return session?.userId ?? null
}

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId(req)
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const prefs = await getPushPreferences(userId)

  return Response.json({
    success: true,
    preferences: CRITICAL_PUSH_NOTIFICATION_TYPES.map((type) => ({
      type,
      enabled: prefs[type],
    })),
  })
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId(req)
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = (await req.json()) as {
      type?: unknown
      enabled?: unknown
    }

    if (typeof body.type !== "string" || typeof body.enabled !== "boolean") {
      return Response.json({ error: "Invalid payload." }, { status: 400 })
    }

    const type = body.type as NotificationType
    if (!CRITICAL_PUSH_NOTIFICATION_TYPES.includes(type)) {
      return Response.json({ error: "Unsupported notification type." }, { status: 400 })
    }

    await setPushPreference(userId, type, body.enabled)
    return Response.json({ success: true })
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }
}

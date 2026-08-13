import { NextRequest } from "next/server"

import { sendPushToSubscription } from "@/lib/push-notifications"

export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return Response.json(
      { error: "Public test push is disabled in production." },
      { status: 403 },
    )
  }

  try {
    const body = (await req.json()) as {
      subscription?: unknown
      title?: unknown
      body?: unknown
      url?: unknown
    }

    const ok = await sendPushToSubscription(body.subscription, {
      title: typeof body.title === "string" ? body.title : "Awaaz test notification",
      body:
        typeof body.body === "string"
          ? body.body
          : "This is a public test push notification from your local dev server.",
      url: typeof body.url === "string" ? body.url : "/notifications",
      tag: "public-test",
    })

    if (!ok) {
      return Response.json(
        { error: "Failed to send test push. Check VAPID configuration and subscription." },
        { status: 400 },
      )
    }

    return Response.json({ success: true })
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }
}

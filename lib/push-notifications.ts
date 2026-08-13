import webpush, { type PushSubscription } from "web-push"
import { prisma } from "@/lib/prisma"
import {
  CRITICAL_PUSH_NOTIFICATION_TYPES,
  type NotificationType,
} from "@/lib/constants"

let vapidConfigured = false

export interface PushPayload {
  title: string
  body: string
  url?: string
  tag?: string
}

function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  const subject = process.env.VAPID_SUBJECT

  if (!publicKey || !privateKey || !subject) {
    return false
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey)
    vapidConfigured = true
    return true
  } catch (error) {
    console.warn("[Push] Failed to configure VAPID", error)
    return false
  }
}

function normalizeSubscription(input: unknown): PushSubscription | null {
  if (!input || typeof input !== "object") return null

  const candidate = input as {
    endpoint?: unknown
    expirationTime?: unknown
    keys?: { p256dh?: unknown; auth?: unknown }
  }

  if (
    typeof candidate.endpoint !== "string" ||
    !candidate.keys ||
    typeof candidate.keys.p256dh !== "string" ||
    typeof candidate.keys.auth !== "string"
  ) {
    return null
  }

  return {
    endpoint: candidate.endpoint,
    expirationTime:
      typeof candidate.expirationTime === "number" ? candidate.expirationTime : null,
    keys: {
      p256dh: candidate.keys.p256dh,
      auth: candidate.keys.auth,
    },
  }
}

export async function savePushSubscription(userId: string, subscription: unknown): Promise<boolean> {
  const normalized = normalizeSubscription(subscription)
  if (!normalized) return false

  await prisma.pushSubscription.upsert({
    where: { endpoint: normalized.endpoint },
    update: {
      userId,
      p256dh: normalized.keys.p256dh,
      auth: normalized.keys.auth,
      expirationTime:
        typeof normalized.expirationTime === "number"
          ? BigInt(Math.trunc(normalized.expirationTime))
          : null,
    },
    create: {
      userId,
      endpoint: normalized.endpoint,
      p256dh: normalized.keys.p256dh,
      auth: normalized.keys.auth,
      expirationTime:
        typeof normalized.expirationTime === "number"
          ? BigInt(Math.trunc(normalized.expirationTime))
          : null,
    },
  })

  return true
}

export async function removePushSubscription(userId: string, endpoint: string): Promise<void> {
  await prisma.pushSubscription.deleteMany({
    where: {
      userId,
      endpoint,
    },
  })
}

export async function sendPushToUser(userId: string, payload: PushPayload): Promise<void> {
  if (!ensureVapidConfigured()) return

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId },
    select: {
      endpoint: true,
      p256dh: true,
      auth: true,
      expirationTime: true,
    },
  })

  if (!subscriptions.length) return

  const body = JSON.stringify(payload)

  for (const subscriptionRow of subscriptions) {
    const subscription: PushSubscription = {
      endpoint: subscriptionRow.endpoint,
      expirationTime:
        typeof subscriptionRow.expirationTime === "bigint"
          ? Number(subscriptionRow.expirationTime)
          : null,
      keys: {
        p256dh: subscriptionRow.p256dh,
        auth: subscriptionRow.auth,
      },
    }

    try {
      await webpush.sendNotification(subscription, body)
    } catch (error) {
      const statusCode =
        typeof error === "object" && error !== null && "statusCode" in error
          ? Number((error as { statusCode?: unknown }).statusCode)
          : undefined

      if (statusCode === 404 || statusCode === 410) {
        await prisma.pushSubscription.deleteMany({
          where: { endpoint: subscriptionRow.endpoint },
        })
      }
    }
  }
}

export async function sendPushToSubscription(
  subscription: unknown,
  payload: PushPayload,
): Promise<boolean> {
  if (!ensureVapidConfigured()) return false

  const normalized = normalizeSubscription(subscription)
  if (!normalized) return false

  await webpush.sendNotification(normalized, JSON.stringify(payload))
  return true
}

export async function getPushPreferences(userId: string): Promise<Record<NotificationType, boolean>> {
  const rows = await prisma.pushNotificationPreference.findMany({
    where: { userId },
    select: {
      type: true,
      pushEnabled: true,
    },
  })

  const enabledByType = Object.fromEntries(
    CRITICAL_PUSH_NOTIFICATION_TYPES.map((type) => [type, true]),
  ) as Record<NotificationType, boolean>

  for (const row of rows) {
    enabledByType[row.type] = row.pushEnabled
  }

  return enabledByType
}

export async function isPushEnabledForType(
  userId: string,
  type: NotificationType,
): Promise<boolean> {
  if (!CRITICAL_PUSH_NOTIFICATION_TYPES.includes(type)) return false

  const row = await prisma.pushNotificationPreference.findUnique({
    where: {
      userId_type: {
        userId,
        type,
      },
    },
    select: {
      pushEnabled: true,
    },
  })

  return row?.pushEnabled ?? true
}

export async function setPushPreference(
  userId: string,
  type: NotificationType,
  pushEnabled: boolean,
): Promise<void> {
  if (!CRITICAL_PUSH_NOTIFICATION_TYPES.includes(type)) {
    throw new Error("Only critical notification types can be configured for push.")
  }

  await prisma.pushNotificationPreference.upsert({
    where: {
      userId_type: {
        userId,
        type,
      },
    },
    update: { pushEnabled },
    create: {
      userId,
      type,
      pushEnabled,
    },
  })
}

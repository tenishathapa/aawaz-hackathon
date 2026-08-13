"use client"

import { useCallback, useEffect, useState } from "react"

interface PushState {
  isSupported: boolean
  isEnabled: boolean
  loading: boolean
  error: string | null
}

function base64ToUint8Array(base64: string): Uint8Array {
  const normalized = base64.replace(/-/g, "+").replace(/_/g, "/")
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4)
  const raw = atob(normalized + padding)
  const output = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i)
  }
  return output
}

function toArrayBuffer(uint8: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(uint8.length)
  const view = new Uint8Array(buffer)
  view.set(uint8)
  return buffer
}

export function usePushNotifications() {
  const [state, setState] = useState<PushState>({
    isSupported: false,
    isEnabled: false,
    loading: false,
    error: null,
  })

  const checkSubscription = useCallback(async () => {
    if (typeof window === "undefined") return

    const isSupported = "serviceWorker" in navigator && "PushManager" in window
    if (!isSupported) {
      setState((prev) => ({ ...prev, isSupported: false, isEnabled: false }))
      return
    }

    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()

    setState((prev) => ({
      ...prev,
      isSupported: true,
      isEnabled: Boolean(subscription),
      error: null,
    }))
  }, [])

  useEffect(() => {
    checkSubscription().catch(() => {
      setState((prev) => ({ ...prev, isSupported: false, error: "Push is not available." }))
    })
  }, [checkSubscription])

  const enable = useCallback(async () => {
    if (typeof window === "undefined") return false

    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    if (!vapidPublicKey) {
      setState((prev) => ({ ...prev, error: "Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY." }))
      return false
    }

    setState((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const permission = await Notification.requestPermission()
      if (permission !== "granted") {
        setState((prev) => ({ ...prev, loading: false, error: "Permission was not granted." }))
        return false
      }

      const registration = await navigator.serviceWorker.ready
      let subscription = await registration.pushManager.getSubscription()

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toArrayBuffer(base64ToUint8Array(vapidPublicKey)),
        })
      }

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      })

      if (!res.ok) {
        setState((prev) => ({ ...prev, loading: false, error: "Failed to enable push alerts." }))
        return false
      }

      setState((prev) => ({ ...prev, isEnabled: true, loading: false, error: null }))
      return true
    } catch {
      setState((prev) => ({ ...prev, loading: false, error: "Failed to enable push alerts." }))
      return false
    }
  }, [])

  const disable = useCallback(async () => {
    if (typeof window === "undefined") return false

    setState((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()

      if (subscription) {
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        })

        await subscription.unsubscribe()
      }

      setState((prev) => ({ ...prev, isEnabled: false, loading: false, error: null }))
      return true
    } catch {
      setState((prev) => ({ ...prev, loading: false, error: "Failed to disable push alerts." }))
      return false
    }
  }, [])

  const sendPublicTest = useCallback(async () => {
    if (typeof window === "undefined") return false

    setState((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()

      if (!subscription) {
        setState((prev) => ({ ...prev, loading: false, error: "Enable push first to run a test." }))
        return false
      }

      const res = await fetch("/api/push/test-public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          title: "Awaaz test notification",
          body: "Push is working. You will only get critical alerts based on your preferences.",
          url: "/notifications",
        }),
      })

      if (!res.ok) {
        setState((prev) => ({ ...prev, loading: false, error: "Failed to send test push." }))
        return false
      }

      setState((prev) => ({ ...prev, loading: false, error: null }))
      return true
    } catch {
      setState((prev) => ({ ...prev, loading: false, error: "Failed to send test push." }))
      return false
    }
  }, [])

  return {
    ...state,
    enable,
    disable,
    sendPublicTest,
    refresh: checkSubscription,
  }
}

"use client"

import { useState, useActionState } from "react"
import { useRouter } from "next/navigation"
import { Key } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { changeAuthorityCredentials } from "@/actions/auth.actions"

export function ChangeCredentialsModal() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const [state, action, pending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      const result = await changeAuthorityCredentials(null, formData)
      if (result.success) {
        setOpen(false)
        router.refresh()
      }
      return result
    },
    { success: false },
  )

  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setOpen(newOpen)
    } else {
      // Reset form when closing
      setOpen(newOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Key className="size-4" />
          Change Credentials
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form action={action} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Change Login Credentials</DialogTitle>
            <DialogDescription>
              Update your login ID and/or password. You'll need to verify your current password.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {/* Current Password */}
            <div>
              <label htmlFor="current-password" className="mb-1 block text-xs font-medium text-foreground">
                Current Password <span className="text-destructive">*</span>
              </label>
              <Input
                id="current-password"
                name="currentPassword"
                type="password"
                placeholder="Enter your current password"
                required
              />
              {state.fields?.currentPassword && (
                <p className="mt-1 text-xs text-destructive">{state.fields.currentPassword}</p>
              )}
            </div>

            {/* New Login ID */}
            <div>
              <label htmlFor="new-login-id" className="mb-1 block text-xs font-medium text-foreground">
                New Login ID <span className="text-muted-foreground text-xs">(optional)</span>
              </label>
              <Input
                id="new-login-id"
                name="newLoginId"
                type="text"
                placeholder="e.g., 9841234567 (leave empty to keep current)"
              />
              {state.fields?.newLoginId && (
                <p className="mt-1 text-xs text-destructive">{state.fields.newLoginId}</p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label htmlFor="new-password" className="mb-1 block text-xs font-medium text-foreground">
                New Password <span className="text-muted-foreground text-xs">(optional)</span>
              </label>
              <Input
                id="new-password"
                name="newPassword"
                type="password"
                placeholder="Minimum 8 characters (leave empty to keep current)"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirm-password" className="mb-1 block text-xs font-medium text-foreground">
                Confirm Password <span className="text-muted-foreground text-xs">(if changing password)</span>
              </label>
              <Input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your new password"
              />
              {state.fields?.confirmPassword && (
                <p className="mt-1 text-xs text-destructive">{state.fields.confirmPassword}</p>
              )}
            </div>
          </div>

          {state.error && (
            <p className="rounded-md bg-destructive/10 p-2 text-xs text-destructive">{state.error}</p>
          )}

          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Update Credentials"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

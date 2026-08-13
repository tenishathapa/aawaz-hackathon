"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MapPin, Bell, Layout, Shield } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

const touristNavItems = [
  {
    href: "/dashboard",
    label: "My Complaints",
    icon: Layout,
    description: "View your submitted complaints",
  },
  {
    href: "/complaints/new",
    label: "File Complaint",
    icon: Shield,
    description: "Report an issue",
  },
  {
    href: "/explore-places",
    label: "Explore Places",
    icon: MapPin,
    description: "View location safety ratings",
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: Bell,
    description: "View updates",
  },
]

export function TouristNavigation() {
  const pathname = usePathname()

  return (
    <nav className="mb-8 border-b border-border">
      <div className="flex flex-col gap-2">
        <div className="hidden md:flex gap-1">
          {touristNavItems.map((item) => {
            const Icon = item.icon
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/")

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-4 py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 border",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-foreground hover:bg-muted/50 hover:border-primary/30",
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* Mobile: Scroll horizontally */}
        <div className="md:hidden overflow-x-auto flex gap-2 pb-2">
          {touristNavItems.map((item) => {
            const Icon = item.icon
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/")

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-2 rounded-lg font-medium text-xs transition-colors flex items-center gap-1 border whitespace-nowrap",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-foreground hover:bg-muted/50 hover:border-primary/30",
                )}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

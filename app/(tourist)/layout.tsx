import { Navbar } from "@/components/layout/navbar"
import { TouristNavigation } from "@/components/layout/tourist-navigation"

export default function TouristLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <TouristNavigation />
          {children}
        </div>
      </main>
    </div>
  )
}

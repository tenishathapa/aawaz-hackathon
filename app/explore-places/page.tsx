import { SafetyScoresPageContent } from "@/components/safety-scores/safety-scores-page-content"
import { Navbar } from "@/components/layout/navbar"

export const metadata = {
  title: "Explore Places - Safety Ratings | Awaaz",
  description:
    "Explore destination safety ratings based on real tourist complaints. Make informed travel decisions with crowdsourced safety data.",
}

export default function ExplorePlacesPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <SafetyScoresPageContent />
        </div>
      </main>
    </>
  )
}

import Link from "next/link";
import { getSession } from "@/lib/session";
import { getPublicComplaintFeed } from "@/server/complaints";

import { Navbar } from "@/components/layout/navbar";
import { PageShell } from "@/components/layout/page-shell";
import { ComplaintFeed } from "@/components/complaint/complaint-feed";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";


const highlights = [
  {
    label: "Instant complaint reference",
    detail:
      "Get a case ID immediately and track every update from authorities.",
  },
  {
    label: "Tourist-first filing",
    detail:
      "Submit harassment, overcharging, safety, and service issues from anywhere.",
  },
  {
    label: "Trusted local response",
    detail:
      "Authorities see your case clearly and can act faster with verified reports.",
  },
];

export default async function Home() {
  const session = await getSession();
  
  // Fetch initial batch of complaints for the feed
  const { complaints: initialComplaints } = await getPublicComplaintFeed(1, 10);

  return (
    <>
      <Navbar />
      <PageShell>
        {/* Header Section */}
        <div className="mb-8">
          <div className="space-y-4 md:flex md:items-center md:justify-between md:space-y-0">
            <div>
              <Badge variant="secondary" className="mb-4">
                Live complaint feed
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Public Complaint Feed
              </h1>
              <p className="mt-2 text-base text-muted-foreground">
                Browse recent complaints filed by travelers. Join the community by filing your own report.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/explore-places">
                  Explore Places
                </Link>
              </Button>
              <Button asChild size="lg">
                <Link href={session ? "/complaints/new" : "/register"}>
                  File a Complaint
                </Link>
              </Button>
              {!session && (
                <Button asChild variant="outline" size="lg">
                  <Link href="/login">Sign in</Link>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid gap-4 sm:grid-cols-3 mb-8">
          {highlights.map((item) => (
            <div key={item.label} className="rounded-lg border border-border/50 bg-surface-strong/30 p-4">
              <p className="font-medium text-sm text-foreground">
                {item.label}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Complaint Feed */}
        <ComplaintFeed
          initialComplaints={initialComplaints}
          userRole={session?.role}
          userId={session?.userId}
        />
      </PageShell>
    </>
  );
}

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

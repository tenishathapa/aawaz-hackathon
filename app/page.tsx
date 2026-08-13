import { getSession } from "@/lib/session";
import { getPublicComplaintFeed } from "@/server/complaints";

import { Navbar } from "@/components/layout/navbar";
import { PageShell } from "@/components/layout/page-shell";
import { ComplaintFeed } from "@/components/complaint/complaint-feed";
import { RegistrationForm } from "@/components/auth/registration-form";

export default async function Home() {
  const session = await getSession();
  
  // Fetch initial batch of complaints for the feed
  const { complaints: initialComplaints } = await getPublicComplaintFeed(1, 10);

  return (
    <>
      <Navbar />
      <PageShell>
        <div className="mx-auto w-full max-w-2xl lg:max-w-3xl">
          <ComplaintFeed
            initialComplaints={initialComplaints}
            userRole={session?.role}
            userId={session?.userId}
          />
        </div>

      </PageShell>
    </>
  );
}

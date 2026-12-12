
import { Suspense } from "react";

import Members from "@/components/members/Members";

import "@/components/members/Members.scss";

export const metadata = {
  title: "Members",
  description: "Manage gym members and membership records.",
};

export default function MembersPage() {
  return (
    <Suspense
      fallback={
        <main className="gym-members" aria-busy="true">
          <p role="status">Loading members...</p>

          <div className="skeleton gym-members-loading" />
        </main>
      }
    >
      <Members />
    </Suspense>
  );
}

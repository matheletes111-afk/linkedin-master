"use client";

import { useState } from "react";
import LogInputForm from "@/components/LogInputForm";
import DraftReviewQueue from "@/components/DraftReviewQueue";

export default function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleLogCreated() {
    setRefreshKey((k) => k + 1);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Dev Agent Dashboard
          </h1>
          <p className="text-sm text-dashboard-muted mt-1">
            Log your work &rarr; Generate posts &rarr; Review &amp; publish
          </p>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
        <aside>
          <LogInputForm onLogCreated={handleLogCreated} />
        </aside>

        <section>
          <DraftReviewQueue refreshKey={refreshKey} />
        </section>
      </div>
    </main>
  );
}

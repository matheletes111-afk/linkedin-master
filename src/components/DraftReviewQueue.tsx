"use client";

import { useEffect, useState } from "react";
import DraftCard from "./DraftCard";

interface Draft {
  id: string;
  platform: string;
  content: string;
  status: string;
  log: { rawNotes: string; category: string };
}

interface Props {
  refreshKey: number;
}

export default function DraftReviewQueue({ refreshKey }: Props) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Pending");
  const [error, setError] = useState("");

  async function fetchDrafts() {
    setLoading(true);
    setError("");

    try {
      const params = filter ? `?status=${filter}` : "";
      const res = await fetch(`/api/drafts${params}`);

      if (!res.ok) throw new Error("Failed to fetch drafts");

      const data = await res.json();
      setDrafts(data.drafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load drafts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDrafts();
  }, [filter, refreshKey]);

  const grouped = drafts.reduce<Record<string, Draft[]>>((acc, draft) => {
    if (!acc[draft.platform]) acc[draft.platform] = [];
    acc[draft.platform].push(draft);
    return acc;
  }, {});

  const platformOrder = ["X", "LinkedIn", "Instagram"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Draft Review Queue</h2>
        <div className="flex gap-1 rounded-lg border border-dashboard-border bg-dashboard-card p-0.5">
          {(["Pending", "Approved", "Posted", ""] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                filter === s
                  ? "bg-dashboard-accent text-dashboard-bg"
                  : "text-dashboard-muted hover:text-white"
              }`}
            >
              {s || "All"}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <p className="text-sm text-dashboard-muted">Loading drafts...</p>
      )}

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {!loading && !error && drafts.length === 0 && (
        <p className="text-sm text-dashboard-muted">
          No drafts found. Start by logging your work above.
        </p>
      )}

      {!loading &&
        platformOrder.map((platform) => {
          const platformDrafts = grouped[platform];
          if (!platformDrafts) return null;

          return (
            <div key={platform}>
              <h3 className="text-sm font-medium text-dashboard-muted mb-2 uppercase tracking-wider">
                {platform}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {platformDrafts.map((draft) => (
                  <DraftCard
                    key={draft.id}
                    id={draft.id}
                    platform={draft.platform}
                    content={draft.content}
                    status={draft.status}
                    rawNotes={draft.log.rawNotes}
                    category={draft.log.category}
                    onUpdate={fetchDrafts}
                  />
                ))}
              </div>
            </div>
          );
        })}
    </div>
  );
}

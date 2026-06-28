"use client";

import { useState } from "react";

const CATEGORIES = [
  "Frontend",
  "Backend",
  "Bug-Fixing",
  "DevOps",
  "Architecture",
  "Learning",
  "Other",
];

interface Props {
  onLogCreated: () => void;
}

export default function LogInputForm({ onLogCreated }: Props) {
  const [rawNotes, setRawNotes] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rawNotes.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawNotes: rawNotes.trim(), category }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to generate posts");
      }

      setRawNotes("");
      onLogCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-dashboard-border bg-dashboard-card p-6 space-y-4"
    >
      <h2 className="text-lg font-semibold text-white">Log Today&apos;s Work</h2>

      <div>
        <label htmlFor="category" className="block text-sm text-dashboard-muted mb-1">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-dashboard-border bg-dashboard-bg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-dashboard-accent"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm text-dashboard-muted mb-1">
          What did you work on? Challenges? Tools used?
        </label>
        <textarea
          id="notes"
          rows={5}
          value={rawNotes}
          onChange={(e) => setRawNotes(e.target.value)}
          placeholder="e.g. Worked on refactoring the auth middleware. Ran into an issue with token expiry not propagating correctly. Ended up using Redis to cache the blacklist..."
          className="w-full rounded-lg border border-dashboard-border bg-dashboard-bg px-3 py-2 text-sm text-white placeholder-dashboard-muted resize-none focus:outline-none focus:ring-2 focus:ring-dashboard-accent"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading || !rawNotes.trim()}
        className="w-full rounded-lg bg-dashboard-accent px-4 py-2 text-sm font-medium text-dashboard-bg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
      >
        {loading ? "Generating posts..." : "Generate Social Posts"}
      </button>
    </form>
  );
}

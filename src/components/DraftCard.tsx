"use client";

import { useState } from "react";

interface DraftCardProps {
  id: string;
  platform: string;
  content: string;
  status: string;
  rawNotes: string;
  category: string;
  onUpdate: () => void;
}

const PLATFORM_COLORS: Record<string, string> = {
  X: "border-l-sky-400",
  LinkedIn: "border-l-blue-600",
  Instagram: "border-l-fuchsia-500",
};

export default function DraftCard({
  id,
  platform,
  content,
  status,
  rawNotes,
  category,
  onUpdate,
}: DraftCardProps) {
  const [editing, setEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function handleAction(action: "approve" | "regenerate" | "edit") {
    setActionLoading(action);

    try {
      const body: Record<string, unknown> = { id, action };
      if (action === "edit") {
        body.content = editedContent;
      }

      const res = await fetch("/api/drafts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Action failed");

      setEditing(false);
      onUpdate();
    } catch {
      alert("Failed to perform action. Please try again.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handlePublish() {
    setActionLoading("publish");

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId: id }),
      });

      if (!res.ok) throw new Error("Publish failed");

      onUpdate();
    } catch {
      alert("Failed to publish. Please try again.");
    } finally {
      setActionLoading(null);
    }
  }

  const borderColor = PLATFORM_COLORS[platform] ?? "border-l-gray-500";

  return (
    <div
      className={`rounded-xl border border-dashboard-border bg-dashboard-card border-l-4 ${borderColor} p-4 space-y-3`}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center rounded-full bg-dashboard-bg px-2.5 py-0.5 text-xs font-medium text-dashboard-accent">
          {platform}
        </span>
        <span
          className={`text-xs font-medium ${
            status === "Approved"
              ? "text-dashboard-success"
              : status === "Posted"
                ? "text-dashboard-muted"
                : "text-dashboard-warning"
          }`}
        >
          {status}
        </span>
      </div>

      <details className="text-xs text-dashboard-muted">
        <summary className="cursor-pointer hover:text-white">
          Source log ({category})
        </summary>
        <p className="mt-1 whitespace-pre-wrap">{rawNotes}</p>
      </details>

      {editing ? (
        <textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          rows={6}
          className="w-full rounded-lg border border-dashboard-border bg-dashboard-bg px-3 py-2 text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-dashboard-accent"
        />
      ) : (
        <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
          {content}
        </p>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        {editing ? (
          <>
            <button
              onClick={() => handleAction("edit")}
              disabled={actionLoading !== null}
              className="rounded-lg bg-dashboard-accent px-3 py-1.5 text-xs font-medium text-dashboard-bg hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {actionLoading === "edit" ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setEditedContent(content);
              }}
              className="rounded-lg border border-dashboard-border px-3 py-1.5 text-xs font-medium text-dashboard-muted hover:text-white transition-colors"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            {status === "Pending" && (
              <button
                onClick={() => handleAction("approve")}
                disabled={actionLoading !== null}
                className="rounded-lg bg-dashboard-success px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {actionLoading === "approve" ? "..." : "Approve"}
              </button>
            )}
            <button
              onClick={() => setEditing(true)}
              disabled={actionLoading !== null}
              className="rounded-lg border border-dashboard-border px-3 py-1.5 text-xs font-medium text-dashboard-muted hover:text-white disabled:opacity-50 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => handleAction("regenerate")}
              disabled={actionLoading !== null}
              className="rounded-lg border border-dashboard-border px-3 py-1.5 text-xs font-medium text-dashboard-muted hover:text-white disabled:opacity-50 transition-colors"
            >
              {actionLoading === "regenerate" ? "Regenerating..." : "Regenerate"}
            </button>
            {status === "Approved" && (
              <button
                onClick={handlePublish}
                disabled={actionLoading !== null}
                className="rounded-lg bg-dashboard-accent px-3 py-1.5 text-xs font-medium text-dashboard-bg hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {actionLoading === "publish" ? "Publishing..." : "Publish Now"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

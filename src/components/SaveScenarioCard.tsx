"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "./ToastProvider";
import type { SavedScenarioRecord, WorkloadInput } from "@/lib/types";
import { BookmarkPlus, Check, Copy, ExternalLink } from "lucide-react";

export function SaveScenarioCard({
  workload,
  onScenarioSaved,
}: {
  workload: WorkloadInput;
  onScenarioSaved?: (scenario: SavedScenarioRecord) => void;
}) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSharePath, setSavedSharePath] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter a scenario name (at least 2 characters).");
      return;
    }

    setSaving(true);
    setError(null);
    setSavedSharePath(null);

    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          workload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error ?? "Failed to save scenario.";
        setError(msg);
        showToast(msg, "error");
        return;
      }
      setSavedSharePath(data.shareUrl);
      setName("");
      setDescription("");
      if (data.scenario && onScenarioSaved) {
        onScenarioSaved(data.scenario);
      }
      showToast("Scenario saved to Neon PostgreSQL!", "success");
    } catch {
      setError("Network error while saving scenario.");
      showToast("Network error while saving scenario.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function copyShareUrl() {
    if (!savedSharePath) return;
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${savedSharePath}`
        : savedSharePath;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    showToast("Shareable URL copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section
      aria-labelledby="save-scenario-heading"
      className="cw-white-card rounded-3xl p-6 sm:p-8"
    >
      <div className="mb-5 flex flex-col gap-3 border-b border-[#E5E5E5] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="save-scenario-heading"
            className="text-xl font-semibold text-[#171717] sm:text-2xl"
          >
            Save &amp; Share Scenario
          </h3>
          <p className="mt-1 text-sm text-[#52525B] sm:text-base">
            Persist this workload to Neon PostgreSQL to generate a shareable URL
            and compare options.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/scenarios"
            className="cw-btn-light rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            View All Saved
          </Link>
          <Link
            href="/compare"
            className="cw-btn-dark rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            Compare Scenarios
          </Link>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 gap-3 md:grid-cols-12"
      >
        <div className="md:col-span-4">
          <label
            htmlFor="scenario-name"
            className="mb-1 block text-xs font-semibold text-[#171717]"
          >
            Scenario Name <span className="text-[#E11D48]">*</span>
          </label>
          <input
            id="scenario-name"
            type="text"
            required
            maxLength={100}
            placeholder="e.g. Semester Exam Portal v2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="cw-input-light w-full rounded-lg px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="md:col-span-5">
          <label
            htmlFor="scenario-desc"
            className="mb-1 block text-xs font-semibold text-[#171717]"
          >
            Notes (Optional)
          </label>
          <input
            id="scenario-desc"
            type="text"
            maxLength={300}
            placeholder="e.g. 3,500 students with 10 AM result spike"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="cw-input-light w-full rounded-lg px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-end md:col-span-3">
          <button
            type="submit"
            disabled={saving}
            className="cw-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            <BookmarkPlus className="h-4 w-4" />
            {saving ? "Saving..." : "Save & Get Link"}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs font-medium text-[#D97706]"
        >
          {error}
        </div>
      )}

      {savedSharePath && (
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[#171717]">
            <span className="font-semibold text-[#059669]">
              Scenario saved!
            </span>{" "}
            Shareable URL:{" "}
            <code className="rounded bg-white px-2 py-0.5 font-mono text-[#171717]">
              {savedSharePath}
            </code>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyShareUrl}
              className="cw-btn-light inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Link
                </>
              )}
            </button>
            <Link
              href={savedSharePath}
              className="cw-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              Open
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

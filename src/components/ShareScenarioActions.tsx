"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "./ToastProvider";
import type { SavedScenarioRecord } from "@/lib/types";
import {
  Check,
  Copy,
  GitCompareArrows,
  SlidersHorizontal,
} from "lucide-react";

export function ShareScenarioActions({
  scenario,
}: {
  scenario: SavedScenarioRecord;
}) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  async function copyUrl() {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : `/scenarios/${scenario.id}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    showToast("Shareable link copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copyUrl}
        className="cw-btn-light inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-[#059669]" />
            Copied URL
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy Share Link
          </>
        )}
      </button>

      <Link
        href={`/?scenarioId=${scenario.id}`}
        className="cw-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Open in Dashboard
      </Link>

      <Link
        href={`/compare?a=${scenario.id}`}
        className="cw-btn-light inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
      >
        <GitCompareArrows className="h-4 w-4" />
        Compare
      </Link>
    </div>
  );
}

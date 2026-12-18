"use client";

import { useState } from "react";
import Link from "next/link";
import { TiltCard } from "./TiltCard";
import type { EstimationResult } from "@/lib/types";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDashed,
} from "lucide-react";

export function RecommendationPanel({
  estimation,
}: {
  estimation: EstimationResult;
}) {
  const [showAuditTrail, setShowAuditTrail] = useState(false);
  const { recommendation } = estimation;

  return (
    <section
      aria-labelledby="recommendation-heading"
      className="cw-white-card rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="recommendation-heading"
            className="text-xl font-semibold text-[#171717] sm:text-2xl"
          >
            Why CloudWise Recommends This Architecture
          </h3>
          <p className="mt-1 text-sm text-[#52525B] sm:text-base">
            Clear, transparent reasoning backed by verifiable rules — no black
            boxes.
          </p>
        </div>

        <Link
          href="/how-we-decide"
          className="cw-btn-light inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          How We Decide
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Rationales */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <TiltCard className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-[#71717A]">
              SERVICE MODEL CHOICE
            </span>
            <span className="rounded-lg bg-[#8B5CF6] px-3 py-1 font-mono text-sm font-bold text-white">
              {recommendation.recommendedServiceModel}
            </span>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#171717] sm:text-base">
            {recommendation.serviceRationale.map((line, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#8B5CF6]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </TiltCard>

        <TiltCard className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-[#71717A]">
              DEPLOYMENT TOPOLOGY CHOICE
            </span>
            <span className="rounded-lg bg-[#111111] px-3 py-1 font-mono text-sm font-bold text-white">
              {recommendation.recommendedDeploymentModel}
            </span>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#171717] sm:text-base">
            {recommendation.deploymentRationale.map((line, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#111111]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </TiltCard>
      </div>

      {/* Progressive Disclosure: Rule Audit Trail */}
      <div className="mt-6 border-t border-[#E5E5E5] pt-5">
        <button
          type="button"
          onClick={() => setShowAuditTrail((v) => !v)}
          aria-expanded={showAuditTrail}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#171717] transition hover:text-[#8B5CF6]"
        >
          {showAuditTrail ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Hide Rule Audit Trail
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              Inspect Rule Audit Trail ({recommendation.evaluatedRules.length}{" "}
              Rules Evaluated)
            </>
          )}
        </button>

        {showAuditTrail && (
          <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {recommendation.evaluatedRules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border p-4 text-sm transition"
                style={
                  rule.triggered
                    ? { borderColor: "#111111", backgroundColor: "#FFFFFF" }
                    : {
                        borderColor: "#E5E5E5",
                        backgroundColor: "#FAFAFA",
                        opacity: 0.78,
                      }
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {rule.triggered ? (
                      <CheckCircle2 className="h-4 w-4 text-[#8B5CF6]" />
                    ) : (
                      <CircleDashed className="h-4 w-4 text-[#A1A1AA]" />
                    )}
                    <span className="font-mono font-semibold text-[#171717]">
                      {rule.id}
                    </span>
                    <span className="font-medium text-[#171717]">
                      {rule.title}
                    </span>
                  </div>
                  <span
                    className="rounded-md px-2.5 py-0.5 text-xs font-semibold"
                    style={
                      rule.triggered
                        ? { backgroundColor: "#111111", color: "#FFFFFF" }
                        : { backgroundColor: "#EEEEEE", color: "#52525B" }
                    }
                  >
                    {rule.triggered ? "TRIGGERED" : "NOT MET"} · {rule.outcome}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-xs text-[#71717A]">
                  if ({rule.condition})
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#52525B]">
                  {rule.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

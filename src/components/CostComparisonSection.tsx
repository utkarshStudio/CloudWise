"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartWrapper } from "./ChartWrapper";
import { TiltCard } from "./TiltCard";
import { formatInr } from "@/lib/format";
import type { CostOptionBreakdown, EstimationResult } from "@/lib/types";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Server,
} from "lucide-react";

const OPTION_COPY: Record<
  CostOptionBreakdown["key"],
  { explanation: string; advantage: string }
> = {
  onDemandIaas: {
    explanation: "Pay hourly for virtual servers that scale with traffic.",
    advantage: "Zero long-term commitment",
  },
  reservedIaas: {
    explanation: "Lock peak server capacity at a 40% reserved discount.",
    advantage: "Predictable 720h billing",
  },
  mixedIaas: {
    explanation: "Combine 24/7 reserved base servers with hourly burst.",
    advantage: "Lowest IaaS compute waste",
  },
  paas: {
    explanation: "Managed app runtime scaling automatically without OS ops.",
    advantage: "Zero server maintenance",
  },
  saas: {
    explanation: "Ready-to-use software billed simply per active user.",
    advantage: "Storage & transfer bundled",
  },
  onPremise: {
    explanation: "Campus-hosted hardware amortized over 36 months + OpEx.",
    advantage: "Full physical data ownership",
  },
};

export function CostComparisonSection({
  estimation,
}: {
  estimation: EstimationResult;
}) {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const { costs, recommendation } = estimation;

  const chartData = costs.allOptions.map((opt) => ({
    name: opt.label
      .replace(" (Managed Auto-Scale)", "")
      .replace(" (Per-User Turnkey)", "")
      .replace(" (Campus Server)", "")
      .replace(" (IaaS Small)", "")
      .replace(" (IaaS Medium)", "")
      .replace(" (IaaS Large)", ""),
    Compute: opt.computeCost,
    Storage: opt.storageCost,
    Transfer: opt.transferCost,
  }));

  return (
    <section
      aria-labelledby="cost-analytics-heading"
      className="cw-white-card rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="cost-analytics-heading"
            className="text-xl font-semibold text-[#171717] sm:text-2xl"
          >
            Monthly Cloud Cost Comparison
          </h3>
          <p className="mt-1 text-sm text-[#52525B] sm:text-base">
            Every option splits compute, storage, and data transfer clearly using
            the ABES Cloud rate card.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 self-start rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3.5 py-2 text-sm font-semibold text-[#16A34A]">
          <Award className="h-4 w-4" />
          Lowest:{" "}
          {
            costs.allOptions.find((o) => o.key === costs.cheapestOptionKey)
              ?.label
          }
        </span>
      </div>

      {/* Visual Pricing Cards (Replacing Spreadsheet Table) */}
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {costs.allOptions.map((opt) => {
          const isRecommended =
            opt.key === recommendation.recommendedCostOptionKey;
          const isCheapest = opt.key === costs.cheapestOptionKey;
          const copy = OPTION_COPY[opt.key];
          const total = Math.max(1, opt.totalMonthlyCost);
          const computePct = Math.round((opt.computeCost / total) * 100);
          const storagePct = Math.round((opt.storageCost / total) * 100);
          const transferPct = Math.max(0, 100 - computePct - storagePct);

          return (
            <TiltCard
              key={opt.key}
              className={`cw-white-card cw-white-card-hover flex flex-col justify-between rounded-2xl p-6 ${
                isRecommended
                  ? "border-2 border-[#8B5CF6] ring-4 ring-[#8B5CF6]/10"
                  : ""
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-[#71717A]">
                    {opt.modelCategory.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isRecommended && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#8B5CF6] px-2.5 py-1 text-xs font-semibold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Recommended
                      </span>
                    )}
                    {isCheapest && (
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#16A34A]">
                        Lowest Cost
                      </span>
                    )}
                  </div>
                </div>

                <h4 className="mt-3 text-lg font-semibold text-[#171717] sm:text-xl">
                  {opt.label}
                </h4>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-bold text-[#171717] tabular-nums">
                    {formatInr(opt.totalMonthlyCost)}
                  </span>
                  <span className="text-sm text-[#71717A]">/month</span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                  {copy.explanation}
                </p>

                {/* Visual Segmented Cost Bar */}
                <div
                  aria-hidden="true"
                  className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#F4F4F5]"
                >
                  {opt.computeCost > 0 && (
                    <div
                      style={{ width: `${computePct}%`, backgroundColor: "#111111" }}
                    />
                  )}
                  {opt.storageCost > 0 && (
                    <div
                      style={{ width: `${storagePct}%`, backgroundColor: "#A1A1AA" }}
                    />
                  )}
                  {opt.transferCost > 0 && (
                    <div
                      style={{ width: `${transferPct}%`, backgroundColor: "#8B5CF6" }}
                    />
                  )}
                </div>

                <div className="mt-4 space-y-2 border-t border-[#F4F4F5] pt-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#52525B]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#111111]" />
                      Compute
                    </span>
                    <span className="font-mono font-semibold text-[#171717] tabular-nums">
                      {formatInr(opt.computeCost, true)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#52525B]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#A1A1AA]" />
                      Storage
                    </span>
                    <span className="font-mono font-medium text-[#52525B] tabular-nums">
                      {formatInr(opt.storageCost, true)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#52525B]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
                      Transfer
                    </span>
                    <span className="font-mono font-medium text-[#52525B] tabular-nums">
                      {formatInr(opt.transferCost, true)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#FAFAFA] px-3.5 py-2.5 text-xs font-medium text-[#171717]">
                ✓ {copy.advantage}
              </div>
            </TiltCard>
          );
        })}
      </div>

      {/* Modern Rounded Stacked Bar Chart */}
      <div className="mt-8 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h4 className="text-base font-semibold text-[#171717] sm:text-lg">
            Visual Cost Breakdown Chart
          </h4>
          <span className="text-xs text-[#71717A]">
            Hover any bar for exact Compute, Storage &amp; Transfer charges
          </span>
        </div>
        <ChartWrapper heightClass="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 16, left: 10, bottom: 10 }}
              barSize={42}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E5E5"
              />
              <XAxis
                dataKey="name"
                tick={{ fill: "#52525B", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#71717A", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111111",
                  borderColor: "#292929",
                  borderRadius: "0.75rem",
                  color: "#FFFFFF",
                  fontSize: "13px",
                }}
                formatter={(value, name) => [
                  formatInr(Number(value ?? 0), true),
                  String(name ?? ""),
                ]}
              />
              <Legend wrapperStyle={{ fontSize: "13px", paddingTop: "10px" }} />
              <Bar
                dataKey="Compute"
                stackId="cost"
                fill="#111111"
                animationDuration={800}
              />
              <Bar
                dataKey="Storage"
                stackId="cost"
                fill="#A1A1AA"
                animationDuration={800}
              />
              <Bar
                dataKey="Transfer"
                stackId="cost"
                fill="#8B5CF6"
                radius={[8, 8, 0, 0]}
                animationDuration={800}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      {/* Progressive Disclosure: Expandable Technical Formulas & IaaS Tier Comparison */}
      <div className="mt-6 border-t border-[#E5E5E5] pt-5">
        <button
          type="button"
          onClick={() => setShowTechnicalDetails((v) => !v)}
          aria-expanded={showTechnicalDetails}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#171717] transition hover:text-[#8B5CF6]"
        >
          {showTechnicalDetails ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Hide Technical Calculations &amp; IaaS Tiers
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              View Technical Calculations &amp; IaaS Tier Comparison
            </>
          )}
        </button>

        {showTechnicalDetails && (
          <div className="mt-5 space-y-6">
            {/* Sizing & Formula list */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {costs.allOptions.map((opt) => (
                <div
                  key={opt.key}
                  className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-sm"
                >
                  <div className="flex items-center justify-between font-semibold text-[#171717]">
                    <span>{opt.label}</span>
                    <span className="font-mono">
                      {formatInr(opt.totalMonthlyCost, true)}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#52525B]">
                    {opt.instanceDetails}
                  </p>
                  <p className="mt-1 text-xs text-[#71717A]">{opt.notes}</p>
                </div>
              ))}
            </div>

            {/* IaaS Small / Medium / Large Tier Strip */}
            <div>
              <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-[#71717A]">
                <Server className="h-4 w-4 text-[#8B5CF6]" />
                IAAS COMPUTE TIER COMPARISON (SMALL VS MEDIUM VS LARGE)
              </h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {costs.iaasTierComparisons.map((tier) => {
                  const isSelected =
                    tier.tier === estimation.summary.selectedIaasTier;
                  return (
                    <div
                      key={tier.tier}
                      className="rounded-xl border p-4 text-sm"
                      style={{
                        borderColor: isSelected ? "#8B5CF6" : "#E5E5E5",
                        backgroundColor: isSelected ? "#FFFFFF" : "#FAFAFA",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#171717]">
                          {tier.name}
                        </span>
                        <span className="font-mono text-xs text-[#52525B]">
                          ₹{tier.hourlyRate}/hr · {tier.capacityRps} req/s
                        </span>
                      </div>
                      <div className="mt-3 space-y-1.5 text-sm text-[#52525B]">
                        <div className="flex justify-between">
                          <span>On-Demand Compute:</span>
                          <span className="font-mono font-medium text-[#171717] tabular-nums">
                            {formatInr(tier.onDemandComputeCost)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Reserved (720h):</span>
                          <span className="font-mono font-medium text-[#171717] tabular-nums">
                            {formatInr(tier.reservedComputeCost)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>
                            Optimal Mixed ({tier.optimalReservedCount} Res):
                          </span>
                          <span className="font-mono font-semibold text-[#16A34A] tabular-nums">
                            {formatInr(tier.mixedComputeCost)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

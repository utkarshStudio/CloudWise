"use client";

import { AnimatedCounter } from "./AnimatedCounter";
import { TiltCard } from "./TiltCard";
import { formatInr } from "@/lib/format";
import type { EstimationResult } from "@/lib/types";
import { AlertTriangle, IndianRupee, Layers, TrendingDown } from "lucide-react";

export function KpiSummaryCards({
  estimation,
}: {
  estimation: EstimationResult;
}) {
  const { recommendation, autoScaling } = estimation;

  return (
    <section
      aria-label="Key infrastructure metrics"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* 1. Estimated Monthly Cost */}
      <TiltCard className="cw-white-card cw-white-card-hover flex flex-col justify-between rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#71717A]">
            ESTIMATED MONTHLY COST
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F0FF] text-[#8B5CF6]">
            <IndianRupee className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-4 font-mono text-3xl font-bold tracking-tight text-[#171717] tabular-nums sm:text-4xl">
          <AnimatedCounter
            value={recommendation.estimatedMonthlyCost}
            formatter={(n) => formatInr(Math.round(n))}
          />
        </p>
        <p className="mt-2 text-sm text-[#52525B]">
          Recommended infrastructure cost.
        </p>
      </TiltCard>

      {/* 2. Recommended Model */}
      <TiltCard className="cw-white-card cw-white-card-hover flex flex-col justify-between rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#71717A]">
            RECOMMENDED MODEL
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7F7F7] text-[#111111]">
            <Layers className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 flex items-center gap-2.5">
          <span className="text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
            {recommendation.recommendedServiceModel}
          </span>
          <span className="rounded-lg bg-[#111111] px-2.5 py-1 text-xs font-semibold text-white">
            {recommendation.recommendedDeploymentModel}
          </span>
        </div>
        <p className="mt-2 text-sm text-[#52525B]">
          {recommendation.recommendedServiceModel === "PaaS"
            ? "Managed application infrastructure."
            : recommendation.recommendedServiceModel === "IaaS"
            ? "Dedicated virtual server control."
            : "Turnkey per-user cloud software."}
        </p>
      </TiltCard>

      {/* 3. Scaling Savings */}
      <TiltCard className="cw-white-card cw-white-card-hover flex flex-col justify-between rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#71717A]">
            SCALING SAVINGS
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
            <TrendingDown className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-4 font-mono text-3xl font-bold tracking-tight text-[#16A34A] tabular-nums sm:text-4xl">
          <AnimatedCounter
            value={autoScaling.monthlySavings}
            formatter={(n) => formatInr(Math.round(n))}
          />
        </p>
        <p className="mt-2 text-sm text-[#52525B]">
          Estimated monthly optimisation.
        </p>
      </TiltCard>

      {/* 4. SLA Breaches */}
      <TiltCard className="cw-white-card cw-white-card-hover flex flex-col justify-between rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#71717A]">
            SLA BREACHES
          </span>
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={
              autoScaling.slaBreachCount > 0
                ? { backgroundColor: "#FEF3C7", color: "#D97706" }
                : { backgroundColor: "#DCFCE7", color: "#16A34A" }
            }
          >
            <AlertTriangle className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-4 font-mono text-3xl font-bold tracking-tight text-[#171717] tabular-nums sm:text-4xl">
          {autoScaling.slaBreachCount}{" "}
          <span className="text-xl font-semibold text-[#52525B]">
            {autoScaling.slaBreachCount === 1 ? "hour" : "hours"}
          </span>
        </p>
        <p className="mt-2 text-sm text-[#52525B]">
          Based on simulated traffic.
        </p>
      </TiltCard>
    </section>
  );
}

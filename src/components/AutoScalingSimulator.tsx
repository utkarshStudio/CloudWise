"use client";

import { useState } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartWrapper } from "./ChartWrapper";
import { TiltCard } from "./TiltCard";
import { formatInr } from "@/lib/format";
import type { EstimationResult } from "@/lib/types";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

export function AutoScalingSimulator({
  estimation,
}: {
  estimation: EstimationResult;
}) {
  const [showBreachLog, setShowBreachLog] = useState(false);
  const { autoScaling } = estimation;

  return (
    <section
      aria-labelledby="autoscaling-heading"
      className="cw-white-card rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="autoscaling-heading"
            className="text-xl font-semibold text-[#171717] sm:text-2xl"
          >
            Auto-Scaling &amp; Elasticity Simulator ({autoScaling.tierName})
          </h3>
          <p className="mt-1 text-sm text-[#52525B] sm:text-base">
            Adds servers automatically at {autoScaling.targetUtilisationPct}%
            utilisation with a {autoScaling.scaleUpDelayHours}-hour warm-up
            delay (minimum {autoScaling.minInstances} server).
          </p>
        </div>

        <span
          className="inline-flex items-center gap-2 self-start rounded-full px-3.5 py-1.5 text-sm font-semibold"
          style={
            autoScaling.slaBreachCount > 0
              ? { backgroundColor: "#FEF3C7", color: "#D97706" }
              : { backgroundColor: "#DCFCE7", color: "#16A34A" }
          }
        >
          <AlertTriangle className="h-4 w-4" />
          {autoScaling.slaBreachCount} SLA Breach{" "}
          {autoScaling.slaBreachCount === 1 ? "Hour" : "Hours"}
        </span>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TiltCard className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
          <span className="text-xs font-semibold tracking-wide text-[#71717A]">
            DYNAMIC VS FIXED PEAK
          </span>
          <p className="mt-2 font-mono text-xl font-bold text-[#171717] tabular-nums sm:text-2xl">
            {formatInr(autoScaling.monthlyDynamicComputeCost)}
            <span className="text-sm font-normal text-[#71717A]">
              {" "}
              / {formatInr(autoScaling.monthlyFixedPeakComputeCost)}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-[#52525B]">
            {autoScaling.dynamicInstanceHoursPerDay} vs{" "}
            {autoScaling.fixedPeakInstanceHoursPerDay} instance-hrs/day
          </p>
        </TiltCard>

        <TiltCard className="rounded-2xl border border-[#DCFCE7] bg-[#F0FDF4] p-5">
          <span className="text-xs font-semibold tracking-wide text-[#16A34A]">
            INFRASTRUCTURE SAVINGS
          </span>
          <p className="mt-2 font-mono text-xl font-bold text-[#16A34A] tabular-nums sm:text-2xl">
            {formatInr(autoScaling.monthlySavings)}
          </p>
          <p className="mt-1.5 text-xs text-[#52525B]">
            Saved vs running {autoScaling.peakRequiredInstances} peak servers
            24/7
          </p>
        </TiltCard>

        <TiltCard className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
          <span className="text-xs font-semibold tracking-wide text-[#71717A]">
            OVER-PROVISIONING WASTE
          </span>
          <p className="mt-2 font-mono text-xl font-bold text-[#171717] tabular-nums sm:text-2xl">
            {autoScaling.overProvisioningWastePct}%
          </p>
          <p className="mt-1.5 text-xs text-[#52525B]">
            Idle capacity avoided by scaling down off-peak
          </p>
        </TiltCard>

        <TiltCard className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
          <span className="text-xs font-semibold tracking-wide text-[#71717A]">
            SCALING DELAY RISK
          </span>
          <p
            className="mt-2 font-mono text-xl font-bold tabular-nums sm:text-2xl"
            style={{
              color: autoScaling.slaBreachCount > 0 ? "#F59E0B" : "#16A34A",
            }}
          >
            {autoScaling.slaBreachCount} / 24 hours
          </p>
          <p className="mt-1.5 truncate text-xs text-[#52525B]">
            {autoScaling.slaBreachCount > 0
              ? `At ${autoScaling.slaBreachHours
                  .map((h) => h.hourLabel)
                  .join(", ")}`
              : "No scaling lag detected"}
          </p>
        </TiltCard>
      </div>

      {/* Charts */}
      <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
          <h4 className="text-base font-semibold text-[#171717]">
            24-Hour Traffic vs Safe Capacity (req/s)
          </h4>
          <p className="mt-1 mb-4 text-sm text-[#52525B]">
            Amber dots mark hours when sudden spikes outpace the 1-hour server
            warm-up delay.
          </p>
          <ChartWrapper heightClass="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={autoScaling.hourlySeries}
                margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="cwSimTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EFEFEF"
                />
                <XAxis
                  dataKey="hourLabel"
                  tick={{ fill: "#71717A", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  interval={3}
                />
                <YAxis
                  tick={{ fill: "#71717A", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111111",
                    borderColor: "#292929",
                    borderRadius: "0.75rem",
                    color: "#FFFFFF",
                    fontSize: "13px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area
                  type="monotone"
                  dataKey="trafficRps"
                  name="Traffic (req/s)"
                  stroke="#8B5CF6"
                  fill="url(#cwSimTraffic)"
                  strokeWidth={2.5}
                  animationDuration={800}
                />
                <Line
                  type="stepAfter"
                  dataKey="targetCapacityRps"
                  name="70% Target Capacity"
                  stroke="#16A34A"
                  strokeWidth={2.2}
                  dot={false}
                  animationDuration={800}
                />
                <Line
                  type="stepAfter"
                  dataKey="capacityRps"
                  name="Max Capacity (100%)"
                  stroke="#A1A1AA"
                  strokeDasharray="4 4"
                  strokeWidth={1.6}
                  dot={false}
                />
                {autoScaling.slaBreachHours.map((breach) => (
                  <ReferenceDot
                    key={breach.hour}
                    x={breach.hourLabel}
                    y={breach.trafficRps}
                    r={6}
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                ))}
              </ComposedChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>

        <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
          <h4 className="text-base font-semibold text-[#171717]">
            Auto-Scaling Instance Count
          </h4>
          <p className="mt-1 mb-4 text-sm text-[#52525B]">
            Compares active servers against ideal demand and fixed peak
            provisioning.
          </p>
          <ChartWrapper heightClass="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={autoScaling.hourlySeries}
                margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EFEFEF"
                />
                <XAxis
                  dataKey="hourLabel"
                  tick={{ fill: "#71717A", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  interval={3}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#71717A", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111111",
                    borderColor: "#292929",
                    borderRadius: "0.75rem",
                    color: "#FFFFFF",
                    fontSize: "13px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="activeInstances"
                  name="Active Instances"
                  fill="#111111"
                  radius={[6, 6, 0, 0]}
                  animationDuration={800}
                />
                <Line
                  type="stepAfter"
                  dataKey="requiredInstances"
                  name="Required Instances"
                  stroke="#8B5CF6"
                  strokeWidth={2.4}
                  dot={false}
                  animationDuration={800}
                />
                <Line
                  type="monotone"
                  dataKey="fixedPeakInstances"
                  name="Fixed Peak"
                  stroke="#A1A1AA"
                  strokeDasharray="5 5"
                  strokeWidth={1.6}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>
      </div>

      {/* SLA Breach Summary + Progressive Disclosure Log */}
      <div className="mt-6 border-t border-[#E5E5E5] pt-5">
        {autoScaling.slaBreachHours.length === 0 ? (
          <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] p-4 text-sm font-medium text-[#16A34A]">
            No SLA breach hours detected — your active servers stay safely
            within the 70% utilisation target all 24 hours.
          </div>
        ) : (
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[#171717]">
                  SLA Breach Hours:
                </span>
                {autoScaling.slaBreachHours.map((pt) => (
                  <span
                    key={pt.hour}
                    className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 font-mono text-xs font-semibold text-[#D97706]"
                  >
                    {pt.hourLabel} ({pt.actualUtilisationPct}%)
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowBreachLog((v) => !v)}
                aria-expanded={showBreachLog}
                className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#171717] hover:text-[#8B5CF6]"
              >
                {showBreachLog ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    Hide Detailed Breach Log
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    Inspect Detailed Breach Log
                  </>
                )}
              </button>
            </div>

            {showBreachLog && (
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {autoScaling.slaBreachHours.map((pt) => (
                  <div
                    key={pt.hour}
                    className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#171717]">
                        {pt.hourLabel}
                      </span>
                      <span
                        className="rounded-md px-2 py-0.5 text-xs font-semibold"
                        style={
                          pt.severeOverload
                            ? { backgroundColor: "#FFE4E6", color: "#E11D48" }
                            : { backgroundColor: "#FEF3C7", color: "#D97706" }
                        }
                      >
                        {pt.severeOverload ? "Overload (>100%)" : "Lag (>70%)"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#52525B]">
                      Traffic reached{" "}
                      <strong className="font-mono text-[#171717]">
                        {pt.trafficRps} req/s
                      </strong>{" "}
                      with {pt.activeInstances} active vs {pt.requiredInstances}{" "}
                      required instances ({pt.actualUtilisationPct}% load, +
                      {pt.deficitRps} req/s over target).
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

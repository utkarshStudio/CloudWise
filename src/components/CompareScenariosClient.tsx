"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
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
import { formatInr, formatNumber } from "@/lib/format";
import type { SavedScenarioRecord } from "@/lib/types";
import {
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  Database,
  GitCompareArrows,
} from "lucide-react";

interface CompareScenariosClientProps {
  scenarios: SavedScenarioRecord[];
  initialA?: string;
  initialB?: string;
  dbConfigured: boolean;
  dbError: string | null;
}

export function CompareScenariosClient({
  scenarios,
  initialA,
  initialB,
  dbConfigured,
  dbError,
}: CompareScenariosClientProps) {
  const [showFullMetrics, setShowFullMetrics] = useState(false);

  const [idA, setIdA] = useState<string>(
    () =>
      (initialA && scenarios.some((s) => s.id === initialA)
        ? initialA
        : scenarios[0]?.id) ?? ""
  );
  const [idB, setIdB] = useState<string>(
    () =>
      (initialB && scenarios.some((s) => s.id === initialB)
        ? initialB
        : scenarios[1]?.id ?? scenarios[0]?.id) ?? ""
  );

  const scenarioA = useMemo(
    () => scenarios.find((s) => s.id === idA) ?? null,
    [scenarios, idA]
  );
  const scenarioB = useMemo(
    () => scenarios.find((s) => s.id === idB) ?? null,
    [scenarios, idB]
  );

  if (!dbConfigured) {
    return (
      <div className="cw-white-card rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#171717]">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
          <div>
            <h2 className="font-semibold text-[#171717]">
              Neon PostgreSQL Required for Scenario Comparison
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Set <code className="font-mono">DATABASE_URL</code> in{" "}
              <code className="font-mono">.env.local</code>, save at least two
              scenarios, and compare them side-by-side.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (dbError) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 text-sm font-medium text-[#E11D48]"
      >
        Database Error: {dbError}
      </div>
    );
  }

  if (scenarios.length < 2 || !scenarioA || !scenarioB) {
    return (
      <div className="cw-white-card rounded-3xl p-10 text-center">
        <GitCompareArrows className="mx-auto h-10 w-10 text-[#171717]" />
        <h2 className="mt-3 text-lg font-semibold text-[#171717]">
          Save at least 2 scenarios to compare
        </h2>
        <p className="mt-1 text-sm text-[#52525B]">
          Currently found {scenarios.length} saved scenario(s) in Neon
          PostgreSQL.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/scenarios/new"
            className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
          >
            Create New Scenario
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/scenarios?tab=demo"
            className="cw-btn-light inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
          >
            Explore Demo Scenarios
          </Link>
        </div>
      </div>
    );
  }

  const costComparisonData = scenarioA.estimation.costs.allOptions.map(
    (optA, idx) => {
      const optB = scenarioB.estimation.costs.allOptions[idx];
      return {
        name: optA.label
          .replace(" (Managed Auto-Scale)", "")
          .replace(" (Per-User Turnkey)", "")
          .replace(" (Campus Server)", "")
          .replace(" (IaaS Small)", "")
          .replace(" (IaaS Medium)", "")
          .replace(" (IaaS Large)", ""),
        [scenarioA.name]: optA.totalMonthlyCost,
        [scenarioB.name]: optB?.totalMonthlyCost ?? 0,
      };
    }
  );

  const trafficComparisonData =
    scenarioA.estimation.autoScaling.hourlySeries.map((ptA, idx) => {
      const ptB = scenarioB.estimation.autoScaling.hourlySeries[idx];
      return {
        hourLabel: ptA.hourLabel,
        [scenarioA.name]: ptA.trafficRps,
        [scenarioB.name]: ptB?.trafficRps ?? 0,
      };
    });

  const costA = scenarioA.estimation.recommendation.estimatedMonthlyCost;
  const costB = scenarioB.estimation.recommendation.estimatedMonthlyCost;
  const monthlySavingsDiff = Math.abs(costA - costB);
  const aIsCheaper = costA <= costB;

  const recOptA =
    scenarioA.estimation.costs[
      scenarioA.estimation.recommendation.recommendedCostOptionKey
    ];
  const recOptB =
    scenarioB.estimation.costs[
      scenarioB.estimation.recommendation.recommendedCostOptionKey
    ];

  const visualBars = [
    {
      label: "Monthly Estimated Cost",
      valA: costA,
      valB: costB,
      displayA: formatInr(costA),
      displayB: formatInr(costB),
    },
    {
      label: "Compute Charges",
      valA: recOptA.computeCost,
      valB: recOptB.computeCost,
      displayA: formatInr(recOptA.computeCost),
      displayB: formatInr(recOptB.computeCost),
    },
    {
      label: "Storage Charges",
      valA: recOptA.storageCost,
      valB: recOptB.storageCost,
      displayA: formatInr(recOptA.storageCost),
      displayB: formatInr(recOptB.storageCost),
    },
    {
      label: "Data Transfer Charges",
      valA: recOptA.transferCost,
      valB: recOptB.transferCost,
      displayA: formatInr(recOptA.transferCost),
      displayB: formatInr(recOptB.transferCost),
    },
    {
      label: "Auto-Scaling Waste Eliminated",
      valA: scenarioA.estimation.autoScaling.overProvisioningWastePct,
      valB: scenarioB.estimation.autoScaling.overProvisioningWastePct,
      displayA: `${scenarioA.estimation.autoScaling.overProvisioningWastePct}%`,
      displayB: `${scenarioB.estimation.autoScaling.overProvisioningWastePct}%`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Selector Bar */}
      <div className="cw-white-card grid grid-cols-1 gap-4 rounded-2xl p-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="compare-select-a"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[#71717A]"
          >
            SCENARIO A
          </label>
          <select
            id="compare-select-a"
            value={idA}
            onChange={(e) => setIdA(e.target.value)}
            className="cw-input-light w-full rounded-xl px-4 py-3 text-sm font-medium"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (
                {formatInr(s.estimation.recommendation.estimatedMonthlyCost)}
                /mo)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="compare-select-b"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[#8B5CF6]"
          >
            SCENARIO B
          </label>
          <select
            id="compare-select-b"
            value={idB}
            onChange={(e) => setIdB(e.target.value)}
            className="cw-input-light w-full rounded-xl px-4 py-3 text-sm font-medium"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (
                {formatInr(s.estimation.recommendation.estimatedMonthlyCost)}
                /mo)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Two Large Side-by-Side Scenario Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[
          {
            label: "SCENARIO A",
            sc: scenarioA,
            isEconomical: aIsCheaper,
            accentColor: "#111111",
          },
          {
            label: "SCENARIO B",
            sc: scenarioB,
            isEconomical: !aIsCheaper,
            accentColor: "#8B5CF6",
          },
        ].map(({ label, sc, isEconomical, accentColor }) => (
          <TiltCard
            key={label}
            className="cw-white-card cw-white-card-hover rounded-3xl p-6 sm:p-7"
            style={
              isEconomical
                ? { borderColor: "#16A34A", borderWidth: "2px" }
                : undefined
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="text-xs font-bold tracking-wider"
                style={{ color: accentColor }}
              >
                {label}
              </span>
              {isEconomical && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#16A34A]">
                  <Award className="h-3.5 w-3.5" />
                  More Economical (-{formatInr(monthlySavingsDiff)}/mo)
                </span>
              )}
            </div>

            <h2 className="mt-3 text-2xl font-bold text-[#171717]">
              {sc.name}
            </h2>
            {sc.description && (
              <p className="mt-1 text-sm text-[#52525B]">{sc.description}</p>
            )}

            <div className="mt-5 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold text-[#171717] tabular-nums sm:text-4xl">
                {formatInr(sc.estimation.recommendation.estimatedMonthlyCost)}
              </span>
              <span className="text-sm text-[#71717A]">/month</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-sm sm:grid-cols-4">
              <div>
                <span className="text-xs text-[#71717A]">Service</span>
                <p className="font-semibold text-[#171717]">
                  {sc.estimation.recommendation.recommendedServiceModel}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#71717A]">Deployment</span>
                <p className="font-semibold text-[#171717]">
                  {sc.estimation.recommendation.recommendedDeploymentModel}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#71717A]">Users</span>
                <p className="font-mono font-semibold text-[#171717]">
                  {formatNumber(sc.workload.users)}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#71717A]">SLA Delay</span>
                <p className="font-mono font-semibold text-[#171717]">
                  {sc.estimation.autoScaling.slaBreachCount}h
                </p>
              </div>
            </div>
          </TiltCard>
        ))}
      </div>

      {/* Visual Comparison Bars (Replacing Spreadsheet Table) */}
      <div className="cw-white-card rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-[#171717] sm:text-2xl">
          Visual Side-by-Side Cost &amp; Efficiency Comparison
        </h2>
        <p className="mt-1 text-sm text-[#52525B]">
          Proportional comparison between{" "}
          <strong className="text-[#171717]">{scenarioA.name}</strong> (black)
          and <strong className="text-[#8B5CF6]">{scenarioB.name}</strong>{" "}
          (purple).
        </p>

        <div className="mt-6 space-y-5">
          {visualBars.map((row) => {
            const max = Math.max(1, row.valA, row.valB);
            const pctA = Math.round((row.valA / max) * 100);
            const pctB = Math.round((row.valB / max) * 100);
            return (
              <div
                key={row.label}
                className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-[#171717]">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-4 font-mono text-xs sm:text-sm">
                    <span className="font-semibold text-[#171717]">
                      A: {row.displayA}
                    </span>
                    <span className="font-semibold text-[#8B5CF6]">
                      B: {row.displayB}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E5E5]">
                    <div
                      className="h-full rounded-full bg-[#111111] transition-all duration-500"
                      style={{ width: `${pctA}%` }}
                    />
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E5E5]">
                    <div
                      className="h-full rounded-full bg-[#8B5CF6] transition-all duration-500"
                      style={{ width: `${pctB}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="cw-white-card rounded-3xl p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#171717]">
            Monthly Cost by Cloud Option
          </h2>
          <ChartWrapper heightClass="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={costComparisonData}
                margin={{ top: 10, right: 12, left: 6, bottom: 12 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EFEFEF"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#71717A", fontSize: 11 }}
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
                  formatter={(val) => formatInr(Number(val ?? 0), true)}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey={scenarioA.name}
                  fill="#111111"
                  radius={[6, 6, 0, 0]}
                  animationDuration={800}
                />
                <Bar
                  dataKey={scenarioB.name}
                  fill="#8B5CF6"
                  radius={[6, 6, 0, 0]}
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>

        <div className="cw-white-card rounded-3xl p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#171717]">
            24-Hour Traffic Curve Overlay (req/s)
          </h2>
          <ChartWrapper heightClass="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trafficComparisonData}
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
                  dataKey={scenarioA.name}
                  stroke="#111111"
                  fill="#111111"
                  fillOpacity={0.08}
                  strokeWidth={2.5}
                  animationDuration={800}
                />
                <Area
                  type="monotone"
                  dataKey={scenarioB.name}
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.14}
                  strokeWidth={2.5}
                  animationDuration={800}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>
      </div>

      {/* Progressive Disclosure: Detailed Metric Diff */}
      <div className="cw-white-card rounded-3xl p-6">
        <button
          type="button"
          onClick={() => setShowFullMetrics((v) => !v)}
          aria-expanded={showFullMetrics}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#171717] hover:text-[#8B5CF6]"
        >
          {showFullMetrics ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Hide Detailed Workload Trade-offs
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              View Detailed Workload Trade-offs &amp; Metrics
            </>
          )}
        </button>

        {showFullMetrics && (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Peak / Avg Traffic",
                a: `${scenarioA.estimation.summary.peakTrafficRps} / ${scenarioA.estimation.summary.avgTrafficRps} req/s`,
                b: `${scenarioB.estimation.summary.peakTrafficRps} / ${scenarioB.estimation.summary.avgTrafficRps} req/s`,
              },
              {
                title: "Storage / Transfer",
                a: `${scenarioA.estimation.summary.storageGb} GB / ${scenarioA.estimation.summary.dataTransferGb} GB`,
                b: `${scenarioB.estimation.summary.storageGb} GB / ${scenarioB.estimation.summary.dataTransferGb} GB`,
              },
              {
                title: "Governance Flags",
                a: `OS: ${scenarioA.workload.osControlRequired ? "Yes" : "No"} · Campus: ${
                  scenarioA.workload.dataMustRemainOnCampus ? "Yes" : "No"
                }`,
                b: `OS: ${scenarioB.workload.osControlRequired ? "Yes" : "No"} · Campus: ${
                  scenarioB.workload.dataMustRemainOnCampus ? "Yes" : "No"
                }`,
              },
              {
                title: "Optimal Mixed Plan",
                a: `${scenarioA.estimation.mixedPlan.optimalReservedInstances} Res · ${formatInr(
                  scenarioA.estimation.mixedPlan.totalMonthlyCost
                )}`,
                b: `${scenarioB.estimation.mixedPlan.optimalReservedInstances} Res · ${formatInr(
                  scenarioB.estimation.mixedPlan.totalMonthlyCost
                )}`,
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-sm"
              >
                <span className="text-xs font-semibold text-[#71717A]">
                  {card.title}
                </span>
                <p className="mt-2 font-mono text-xs text-[#171717]">
                  <strong>A:</strong> {card.a}
                </p>
                <p className="mt-1 font-mono text-xs text-[#8B5CF6]">
                  <strong>B:</strong> {card.b}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

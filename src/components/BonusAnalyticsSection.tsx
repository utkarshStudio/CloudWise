"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartWrapper } from "./ChartWrapper";
import { TiltCard } from "./TiltCard";
import { formatInr } from "@/lib/format";
import type { EstimationResult } from "@/lib/types";

export function BonusAnalyticsSection({
  estimation,
}: {
  estimation: EstimationResult;
}) {
  const { mixedPlan, breakEven } = estimation;

  const optimalSweepPoint = mixedPlan.sweep.find(
    (s) => s.reservedInstances === mixedPlan.optimalReservedInstances
  );

  return (
    <section
      aria-labelledby="bonus-analytics-heading"
      className="grid grid-cols-1 gap-6 xl:grid-cols-2"
    >
      {/* Mixed Pricing Optimiser */}
      <TiltCard className="cw-white-card cw-white-card-hover rounded-3xl p-6 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4">
          <div>
            <h3
              id="bonus-analytics-heading"
              className="text-xl font-semibold text-[#171717]"
            >
              Mixed Pricing Optimiser
            </h3>
            <p className="mt-1 text-sm text-[#52525B]">
              Blends 24/7 Reserved servers with On-Demand burst to find the
              cheapest IaaS mix ({mixedPlan.tierName}).
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#8B5CF6] px-3 py-1 font-mono text-xs font-semibold text-white">
            Optimal: {mixedPlan.optimalReservedInstances} Reserved
          </span>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
            <span className="text-xs font-medium text-[#71717A]">
              Reserved Base
            </span>
            <p className="mt-1 font-mono text-lg font-bold text-[#171717] tabular-nums">
              {mixedPlan.optimalReservedInstances} inst
            </p>
            <p className="font-mono text-xs text-[#52525B] tabular-nums">
              {formatInr(mixedPlan.reservedComputeCost)}/mo
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
            <span className="text-xs font-medium text-[#71717A]">
              On-Demand Burst
            </span>
            <p className="mt-1 font-mono text-lg font-bold text-[#171717] tabular-nums">
              0–{mixedPlan.maxOnDemandBurstInstances} inst
            </p>
            <p className="font-mono text-xs text-[#52525B] tabular-nums">
              {formatInr(mixedPlan.onDemandBurstComputeCost)}/mo
            </p>
          </div>

          <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] p-3.5">
            <span className="text-xs font-medium text-[#16A34A]">
              vs On-Demand
            </span>
            <p className="mt-1 font-mono text-lg font-bold text-[#16A34A] tabular-nums">
              -{formatInr(mixedPlan.savingsVsOnDemand)}
            </p>
            <p className="text-xs text-[#52525B]">saved/mo</p>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
            <span className="text-xs font-medium text-[#8B5CF6]">
              vs Reserved
            </span>
            <p className="mt-1 font-mono text-lg font-bold text-[#8B5CF6] tabular-nums">
              -{formatInr(mixedPlan.savingsVsReserved)}
            </p>
            <p className="text-xs text-[#52525B]">saved/mo</p>
          </div>
        </div>

        <ChartWrapper heightClass="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={mixedPlan.sweep}
              margin={{ top: 10, right: 16, left: 6, bottom: 5 }}
            >
              <defs>
                <linearGradient id="cwMixedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#EFEFEF"
              />
              <XAxis
                dataKey="reservedInstances"
                tick={{ fill: "#71717A", fontSize: 12 }}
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
                labelFormatter={(label) => `Reserved Base: ${label} instances`}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Area
                type="monotone"
                dataKey="totalComputeCost"
                name="Total Compute Cost"
                stroke="#111111"
                strokeWidth={2.5}
                fill="url(#cwMixedGrad)"
                animationDuration={800}
              />
              <Line
                type="monotone"
                dataKey="reservedMonthlyCost"
                name="Reserved Base"
                stroke="#8B5CF6"
                strokeDasharray="4 4"
                strokeWidth={1.8}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="onDemandBurstMonthlyCost"
                name="On-Demand Burst"
                stroke="#A1A1AA"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                dot={false}
              />
              {optimalSweepPoint && (
                <ReferenceDot
                  x={optimalSweepPoint.reservedInstances}
                  y={optimalSweepPoint.totalComputeCost}
                  r={6}
                  fill="#16A34A"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </TiltCard>

      {/* 36-Month Break-Even Analysis */}
      <TiltCard className="cw-white-card cw-white-card-hover rounded-3xl p-6 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4">
          <div>
            <h3 className="text-xl font-semibold text-[#171717]">
              36-Month Break-Even Analysis
            </h3>
            <p className="mt-1 text-sm text-[#52525B]">
              Compares On-Premise ({formatInr(breakEven.onPremiseUpfrontCapex)}{" "}
              upfront + {formatInr(breakEven.onPremiseMonthlyOpex)}/mo) against
              cloud over 3 years.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#111111] px-3 py-1 text-xs font-semibold text-white">
            {breakEven.breakEvenVsRecommendedMonth
              ? `Break-Even: Month ${breakEven.breakEvenVsRecommendedMonth}`
              : "Cloud Cheaper (36m)"}
          </span>
        </div>

        <div className="mb-5 grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
            <span className="text-xs font-medium text-[#71717A]">
              vs Recommended
            </span>
            <p className="mt-1 font-mono text-base font-bold text-[#171717]">
              {breakEven.breakEvenVsRecommendedMonth
                ? `Month ${breakEven.breakEvenVsRecommendedMonth}`
                : "Cloud Wins"}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
            <span className="text-xs font-medium text-[#71717A]">
              vs On-Demand
            </span>
            <p className="mt-1 font-mono text-base font-bold text-[#171717]">
              {breakEven.breakEvenVsOnDemandMonth
                ? `Month ${breakEven.breakEvenVsOnDemandMonth}`
                : "Cloud Wins"}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
            <span className="text-xs font-medium text-[#71717A]">vs PaaS</span>
            <p className="mt-1 font-mono text-base font-bold text-[#171717]">
              {breakEven.breakEvenVsPaaSMonth
                ? `Month ${breakEven.breakEvenVsPaaSMonth}`
                : "Cloud Wins"}
            </p>
          </div>
        </div>

        <ChartWrapper heightClass="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={breakEven.series}
              margin={{ top: 10, right: 16, left: 10, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#EFEFEF"
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "#71717A", fontSize: 12 }}
                tickFormatter={(m) => `M${m}`}
                axisLine={false}
                tickLine={false}
                interval={5}
              />
              <YAxis
                tick={{ fill: "#71717A", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  `₹${Math.round(Number(v) / 1000).toLocaleString("en-IN")}k`
                }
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
                  formatInr(Number(value ?? 0)),
                  String(name ?? ""),
                ]}
                labelFormatter={(m) => `Month ${m}`}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="onPremiseCumulative"
                name="On-Premise (CapEx+OpEx)"
                stroke="#F59E0B"
                strokeWidth={2.5}
                dot={false}
                animationDuration={800}
              />
              <Line
                type="monotone"
                dataKey="onDemandIaasCumulative"
                name="On-Demand IaaS"
                stroke="#111111"
                strokeWidth={2.2}
                dot={false}
                animationDuration={800}
              />
              <Line
                type="monotone"
                dataKey="mixedIaasCumulative"
                name="Mixed IaaS"
                stroke="#16A34A"
                strokeWidth={2.2}
                dot={false}
                animationDuration={800}
              />
              <Line
                type="monotone"
                dataKey="paasCumulative"
                name="PaaS"
                stroke="#8B5CF6"
                strokeWidth={2.2}
                dot={false}
                animationDuration={800}
              />
              {breakEven.breakEvenVsRecommendedMonth && (
                <ReferenceLine
                  x={breakEven.breakEvenVsRecommendedMonth}
                  stroke="#8B5CF6"
                  strokeDasharray="4 4"
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </TiltCard>
    </section>
  );
}

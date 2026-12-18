"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { AnimatedCounter } from "./AnimatedCounter";
import { ChartWrapper } from "./ChartWrapper";
import { TiltCard } from "./TiltCard";
import { formatInr } from "@/lib/format";
import type { EstimationResult } from "@/lib/types";
import { ArrowRight, Check } from "lucide-react";

type HeroCardKey = "monthly" | "scaling" | "overview" | null;

const BASE_HERO_SHADOW = "var(--cw-shadow-float)";
const ACTIVE_HERO_SHADOW =
  "0 36px 72px -14px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(139, 92, 246, 0.45)";

export function HeroSection({
  estimation,
  loadedScenarioTitle,
}: {
  estimation: EstimationResult;
  loadedScenarioTitle?: string | null;
}) {
  const [hoveredCard, setHoveredCard] = useState<HeroCardKey>(null);
  const { recommendation, costs, autoScaling } = estimation;

  const miniCostBars = [
    { name: "On-Dem", cost: costs.onDemandIaas.totalMonthlyCost, key: "onDemandIaas" },
    { name: "Res", cost: costs.reservedIaas.totalMonthlyCost, key: "reservedIaas" },
    { name: "Mixed", cost: costs.mixedIaas.totalMonthlyCost, key: "mixedIaas" },
    { name: "PaaS", cost: costs.paas.totalMonthlyCost, key: "paas" },
    { name: "SaaS", cost: costs.saas.totalMonthlyCost, key: "saas" },
    { name: "Prem", cost: costs.onPremise.totalMonthlyCost, key: "onPremise" },
  ];

  return (
    <section
      aria-label="CloudWise hero"
      className="flex w-full items-center border-b border-[#292929] py-14 sm:py-16 lg:py-20"
      style={{
        minHeight: "100svh",
        width: "100%",
        background: "#080808",
      }}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-6">
          <p
            className="cw-enter text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: "#8B5CF6" }}
          >
            Cloud Intelligence Platform
            {loadedScenarioTitle ? ` · ${loadedScenarioTitle}` : ""}
          </p>

          <h1 className="cw-enter-delay-1 mt-4 text-[44px] font-bold leading-[1.03] tracking-[-0.045em] text-white sm:text-[60px] lg:text-[72px]">
            Make Smarter
            <br />
            Cloud Decisions<span style={{ color: "#8B5CF6" }}>.</span>
          </h1>

          <p className="cw-enter-delay-2 mt-5 max-w-lg text-base leading-[1.65] text-[#999999] sm:text-lg">
            Understand infrastructure costs, discover the right cloud
            architecture and optimise your workload with intelligent cloud
            analysis.
          </p>

          <div className="cw-enter-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#workload-workspace"
              className="cw-btn-primary group inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold"
            >
              Analyse Your Workload
              <ArrowRight className="h-4 w-4 transition-transform duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
            </a>
            <Link
              href="/how-we-decide"
              className="cw-btn-dark group inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold"
            >
              Explore Platform
              <ArrowRight className="h-4 w-4 opacity-70 transition-all duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:opacity-100" />
            </Link>
          </div>

          <div className="cw-enter-delay-3 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#999999]">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" style={{ color: "#8B5CF6" }} />
              ABES Cloud Rate Card
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" style={{ color: "#8B5CF6" }} />
              24h Auto-Scaling Simulator
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" style={{ color: "#8B5CF6" }} />
              Neon PostgreSQL Scenarios
            </span>
          </div>
        </div>

        {/* Right Floating Pure-White Overlapping Dashboard Preview */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-[540px]">
            {/* Top Row: Main White Summary Card + Mini Auto-Scaling Card */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <TiltCard
                hoverScale={1.04}
                hoverLiftPx={-8}
                onHoverChange={(hovered) =>
                  setHoveredCard(hovered ? "monthly" : null)
                }
                className={`cw-white-card relative rounded-2xl p-5 sm:col-span-7 ${
                  hoveredCard === "monthly" ? "z-30" : "z-[2]"
                }`}
                style={{
                  boxShadow:
                    hoveredCard === "monthly"
                      ? ACTIVE_HERO_SHADOW
                      : BASE_HERO_SHADOW,
                  borderColor:
                    hoveredCard === "monthly"
                      ? "rgba(139, 92, 246, 0.7)"
                      : "#E5E5E5",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#999999]">
                    Monthly Infrastructure Cost
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: "#8B5CF6" }}
                  />
                </div>
                <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-[#171717] tabular-nums">
                  <AnimatedCounter
                    value={recommendation.estimatedMonthlyCost}
                    formatter={(n) => formatInr(Math.round(n))}
                  />
                </p>
                <p className="mt-1 text-xs font-medium text-[#525252]">
                  {recommendation.recommendedCostOptionLabel}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5E5E5] pt-3">
                  <span className="rounded-md bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-white">
                    {recommendation.recommendedServiceModel}
                  </span>
                  <span className="rounded-md border border-[#E5E5E5] bg-[#F7F7F7] px-2.5 py-1 text-[11px] font-semibold text-[#171717]">
                    {recommendation.recommendedDeploymentModel} Cloud
                  </span>
                  <span
                    className="ml-auto font-mono text-[11px] font-semibold"
                    style={{ color: "#8B5CF6" }}
                  >
                    -{formatInr(autoScaling.monthlySavings)}/mo
                  </span>
                </div>
              </TiltCard>

              {/* Mini Auto-Scaling Card */}
              <TiltCard
                hoverScale={1.04}
                hoverLiftPx={-8}
                onHoverChange={(hovered) =>
                  setHoveredCard(hovered ? "scaling" : null)
                }
                className={`cw-white-card relative flex flex-col justify-between rounded-2xl p-4 sm:col-span-5 ${
                  hoveredCard === "scaling" ? "z-30" : "z-[2]"
                }`}
                style={{
                  boxShadow:
                    hoveredCard === "scaling"
                      ? ACTIVE_HERO_SHADOW
                      : BASE_HERO_SHADOW,
                  borderColor:
                    hoveredCard === "scaling"
                      ? "rgba(139, 92, 246, 0.7)"
                      : "#E5E5E5",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#999999]">
                    24h Scaling
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#171717]">
                    {autoScaling.slaBreachCount}h breach
                  </span>
                </div>
                <div className="mt-2">
                  <ChartWrapper heightClass="h-20">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={autoScaling.hourlySeries}
                        margin={{ top: 4, right: 2, left: 2, bottom: 0 }}
                      >
                        <Area
                          type="monotone"
                          dataKey="trafficRps"
                          stroke="#171717"
                          strokeWidth={2}
                          fill="#EEEEEE"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </ChartWrapper>
                </div>
                <p className="mt-1 text-[11px] text-[#525252]">
                  Peak {autoScaling.peakTrafficRps} req/s ·{" "}
                  {autoScaling.overProvisioningWastePct}% waste cut
                </p>
              </TiltCard>
            </div>

            {/* Bottom Overlapping White Cost Comparison Card */}
            <TiltCard
              hoverScale={1.04}
              hoverLiftPx={-8}
              onHoverChange={(hovered) =>
                setHoveredCard(hovered ? "overview" : null)
              }
              className={`cw-white-card relative mt-4 rounded-2xl p-5 sm:ml-10 sm:-mt-4 ${
                hoveredCard === "overview" ? "z-30" : "z-10"
              }`}
              style={{
                boxShadow:
                  hoveredCard === "overview"
                    ? ACTIVE_HERO_SHADOW
                    : BASE_HERO_SHADOW,
                borderColor:
                  hoveredCard === "overview"
                    ? "rgba(139, 92, 246, 0.7)"
                    : "#E5E5E5",
              }}
            >
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-[#171717]">
                    Cost Comparison Overview
                  </span>
                  <span className="ml-2 text-xs text-[#999999]">
                    ABES Rate Card
                  </span>
                </div>
                <span className="rounded-md bg-[#F7F7F7] px-2 py-0.5 font-mono text-[11px] font-medium text-[#171717]">
                  INR / mo
                </span>
              </div>

              <ChartWrapper heightClass="h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={miniCostBars}
                    margin={{ top: 6, right: 4, left: 4, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#666666", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#111111",
                        borderColor: "#292929",
                        color: "#FFFFFF",
                        borderRadius: "0.5rem",
                        fontSize: "12px",
                      }}
                      formatter={(val) => formatInr(Number(val ?? 0))}
                    />
                    <Bar dataKey="cost" radius={[5, 5, 0, 0]}>
                      {miniCostBars.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={
                            entry.key === recommendation.recommendedCostOptionKey
                              ? "#8B5CF6"
                              : "#171717"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartWrapper>
            </TiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}

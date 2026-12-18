"use client";

import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartWrapper } from "./ChartWrapper";
import { RevealOnScroll } from "./RevealOnScroll";
import { TiltCard } from "./TiltCard";
import { formatInr, formatNumber } from "@/lib/format";
import type { EstimationResult, SavedScenarioRecord } from "@/lib/types";
import {
  Activity,
  ArrowRight,
  Building2,
  Cloud,
  Cpu,
  Database,
  Globe2,
  Layers,
  Lock,
  Network,
  Server,
  Users,
} from "lucide-react";

interface LandingSectionsProps {
  estimation: EstimationResult;
  savedScenarios: SavedScenarioRecord[];
  dbConfigured: boolean;
}

const DEPLOYMENT_MODEL_CARDS = [
  {
    key: "Public" as const,
    title: "Public Cloud",
    icon: Globe2,
    summary: "Pay-as-you-go shared cloud with zero upfront hardware.",
  },
  {
    key: "Private" as const,
    title: "Private Cloud",
    icon: Lock,
    summary: "Dedicated campus-perimeter servers for strict data residency.",
  },
  {
    key: "Hybrid" as const,
    title: "Hybrid Cloud",
    icon: Network,
    summary: "Keep sensitive records on campus while bursting traffic spikes.",
  },
  {
    key: "Community" as const,
    title: "Community Cloud",
    icon: Building2,
    summary: "Pooled academic governance across partner departments.",
  },
];

export function LandingSections({
  estimation,
  savedScenarios,
  dbConfigured,
}: LandingSectionsProps) {
  const { costs, recommendation, autoScaling } = estimation;

  const bestIaasCost = Math.min(
    costs.onDemandIaas.totalMonthlyCost,
    costs.reservedIaas.totalMonthlyCost,
    costs.mixedIaas.totalMonthlyCost
  );

  const serviceModelCards = [
    {
      key: "IaaS" as const,
      title: "IaaS",
      subtitle: "Infrastructure as a Service",
      icon: Server,
      description:
        "Full virtual server control with root OS access and flexible sizing tiers.",
      useCase: "Custom Linux kernels, ML workloads, and specialized daemons.",
      advantage: "40% Reserved discount + mixed burst savings",
      monthlyPrice: bestIaasCost,
    },
    {
      key: "PaaS" as const,
      title: "PaaS",
      subtitle: "Platform as a Service",
      icon: Layers,
      description:
        "Managed application runtime that scales automatically without server ops.",
      useCase: "Web platforms, REST APIs, and variable campus portals.",
      advantage: "Zero OS maintenance or manual patching",
      monthlyPrice: costs.paas.totalMonthlyCost,
    },
    {
      key: "SaaS" as const,
      title: "SaaS",
      subtitle: "Software as a Service",
      icon: Cloud,
      description:
        "Ready-to-use software billed simply per user with storage included.",
      useCase: "Team collaboration, administrative tools, and small portals.",
      advantage: "Predictable per-user licensing",
      monthlyPrice: costs.saas.totalMonthlyCost,
    },
  ];

  const archSteps = [
    {
      step: "01",
      label: "Users",
      value: `${formatNumber(estimation.summary.users)} users`,
      icon: Users,
    },
    {
      step: "02",
      label: "Application",
      value: `${estimation.summary.peakTrafficRps} req/s peak`,
      icon: Activity,
    },
    {
      step: "03",
      label: "Cloud Service",
      value: recommendation.recommendedServiceModel,
      icon: Cpu,
    },
    {
      step: "04",
      label: "Deployment",
      value: `${recommendation.recommendedDeploymentModel} Cloud`,
      icon: Layers,
    },
    {
      step: "05",
      label: "Database",
      value: estimation.summary.dataMustRemainOnCampus
        ? "Campus Store"
        : "Neon PostgreSQL",
      icon: Database,
    },
  ];

  const maxScenarioCost = Math.max(
    1,
    ...savedScenarios.map(
      (s) => s.estimation.recommendation.estimatedMonthlyCost
    )
  );

  return (
    <div>
      {/* SECTION 1 — SERVICE MODEL RECOMMENDATIONS (Solid Black #080808) */}
      <section
        aria-labelledby="section-recommendations"
        className="border-t border-[#292929] bg-[#080808] py-16 text-white sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#8B5CF6]">
                  SERVICE MODEL RECOMMENDATIONS
                </p>
                <h2
                  id="section-recommendations"
                  className="mt-3 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-[44px] lg:text-[52px]"
                >
                  The Right Architecture Starts Here.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
                  Compare the three cloud service models side-by-side with live
                  estimated pricing for your workload.
                </p>
              </div>
              <Link
                href="/how-we-decide"
                className="cw-btn-dark inline-flex items-center gap-2 self-start rounded-xl px-5 py-3 text-sm font-semibold"
              >
                Read Decision Rules
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {serviceModelCards.map((card, idx) => {
              const Icon = card.icon;
              const isSelected =
                recommendation.recommendedServiceModel === card.key;
              return (
                <RevealOnScroll key={card.key} delayMs={idx * 70}>
                  <TiltCard
                    className="cw-black-card cw-black-card-hover flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7"
                    style={
                      isSelected
                        ? { borderColor: "#8B5CF6", borderWidth: "1.5px" }
                        : undefined
                    }
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#292929] bg-[#080808] text-white">
                          <Icon className="h-5 w-5" />
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-[#8B5CF6] px-3 py-1 text-xs font-semibold text-white">
                            Recommended
                          </span>
                        )}
                      </div>

                      <h3 className="mt-5 text-2xl font-bold text-white">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#A1A1AA]">
                        {card.subtitle}
                      </p>

                      <div className="mt-4 flex items-baseline gap-1.5">
                        <span className="font-mono text-2xl font-bold text-white tabular-nums sm:text-3xl">
                          {formatInr(card.monthlyPrice)}
                        </span>
                        <span className="text-sm text-[#A1A1AA]">/month</span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8] sm:text-base">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-2 border-t border-[#292929] pt-4 text-sm text-[#A1A1AA]">
                      <p>
                        <strong className="text-white">Best for:</strong>{" "}
                        {card.useCase}
                      </p>
                      <p className="text-[#16A34A]">✓ {card.advantage}</p>
                    </div>
                  </TiltCard>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* Deployment Architecture Row */}
          <div className="mt-10 border-t border-[#292929] pt-10">
            <h3 className="text-xl font-semibold text-white sm:text-2xl">
              Deployment Architecture Models
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DEPLOYMENT_MODEL_CARDS.map((dep, idx) => {
                const Icon = dep.icon;
                const isSelected =
                  recommendation.recommendedDeploymentModel === dep.key;
                return (
                  <RevealOnScroll key={dep.key} delayMs={idx * 50}>
                    <TiltCard
                      className="cw-black-card cw-black-card-hover h-full rounded-2xl p-5"
                      style={
                        isSelected
                          ? { borderColor: "#8B5CF6", borderWidth: "1.5px" }
                          : undefined
                      }
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="h-5 w-5 text-white" />
                        {isSelected && (
                          <span className="rounded-full bg-[#8B5CF6] px-2.5 py-0.5 text-xs font-semibold text-white">
                            Active Fit
                          </span>
                        )}
                      </div>
                      <h4 className="mt-4 text-lg font-semibold text-white">
                        {dep.title}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                        {dep.summary}
                      </p>
                    </TiltCard>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — ELASTICITY & ARCHITECTURE PIPELINE (White #FFFFFF) */}
      <section
        aria-labelledby="section-elasticity"
        className="border-t border-[#E5E5E5] bg-[#FFFFFF] py-16 text-[#171717] sm:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <RevealOnScroll className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#8B5CF6]">
                ELASTICITY &amp; AUTO-SCALING
              </p>
              <h2
                id="section-elasticity"
                className="mt-3 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-[#171717] sm:text-[44px]"
              >
                Scale With Demand. Not Guesswork.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#52525B] sm:text-lg">
                Automatically add capacity during traffic surges and turn off
                idle servers overnight to cut waste without risking downtime.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-5">
                  <span className="text-xs font-semibold text-[#71717A]">
                    MONTHLY SAVINGS
                  </span>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#16A34A] tabular-nums">
                    {formatInr(autoScaling.monthlySavings)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-5">
                  <span className="text-xs font-semibold text-[#71717A]">
                    WASTE AVOIDED
                  </span>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#171717] tabular-nums">
                    {autoScaling.overProvisioningWastePct}%
                  </p>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll className="lg:col-span-7" delayMs={80}>
              <div className="cw-white-card rounded-3xl p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-base font-semibold text-[#171717]">
                    24-Hour Traffic vs Safe Capacity ({autoScaling.tierName})
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#71717A]">
                    {autoScaling.slaBreachCount}h delay breach
                  </span>
                </div>
                <ChartWrapper heightClass="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={autoScaling.hourlySeries}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="cwLandingArea" x1="0" y1="0" x2="0" y2="1">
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
                          color: "#FFFFFF",
                          borderRadius: "0.75rem",
                          fontSize: "13px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="trafficRps"
                        name="Traffic (req/s)"
                        stroke="#8B5CF6"
                        strokeWidth={2.5}
                        fill="url(#cwLandingArea)"
                        animationDuration={800}
                      />
                      <Area
                        type="stepAfter"
                        dataKey="targetCapacityRps"
                        name="70% Target SLA Capacity"
                        stroke="#16A34A"
                        strokeWidth={2}
                        fillOpacity={0}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartWrapper>
              </div>
            </RevealOnScroll>
          </div>

          {/* Architecture Flow */}
          <div className="border-t border-[#E5E5E5] pt-14">
            <RevealOnScroll>
              <div className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-semibold tracking-wider text-[#8B5CF6]">
                  CLOUD ARCHITECTURE INSIGHTS
                </p>
                <h2 className="mt-3 text-[32px] font-bold tracking-[-0.03em] text-[#171717] sm:text-[42px]">
                  Understand Every Infrastructure Layer.
                </h2>
              </div>
            </RevealOnScroll>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-5 md:items-center">
              {archSteps.map((node, idx) => {
                const Icon = node.icon;
                return (
                  <RevealOnScroll key={node.step} delayMs={idx * 60}>
                    <div className="flex flex-col items-center">
                      <TiltCard className="cw-white-card cw-white-card-hover w-full rounded-2xl p-5 text-center">
                        <span className="font-mono text-xs font-semibold text-[#71717A]">
                          Layer {node.step}
                        </span>
                        <div className="mx-auto mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F7F7] text-[#171717]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-[#171717]">
                          {node.label}
                        </h3>
                        <p className="mt-1 font-mono text-sm font-semibold text-[#8B5CF6]">
                          {node.value}
                        </p>
                      </TiltCard>
                      {idx < archSteps.length - 1 && (
                        <svg
                          aria-hidden="true"
                          width="28"
                          height="12"
                          viewBox="0 0 28 12"
                          className="my-1 hidden md:block"
                        >
                          <line
                            x1="2"
                            y1="6"
                            x2="26"
                            y2="6"
                            stroke="#8B5CF6"
                            strokeWidth="1.5"
                            className="cw-flow-line"
                          />
                        </svg>
                      )}
                    </div>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — SAVED SCENARIOS GALLERY (Soft Grey #F7F7F7) */}
      <section
        aria-labelledby="section-saved-scenarios"
        className="border-t border-[#E5E5E5] bg-[#F7F7F7] py-16 text-[#171717] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#8B5CF6]">
                  SAVED SCENARIOS
                </p>
                <h2
                  id="section-saved-scenarios"
                  className="mt-3 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-[#171717] sm:text-[44px] lg:text-[52px]"
                >
                  Every Workload. One Intelligent Workspace.
                </h2>
              </div>
              <Link
                href="/scenarios"
                className="cw-btn-light inline-flex items-center gap-2 self-start rounded-xl px-5 py-3 text-sm font-semibold"
              >
                Open Scenario Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealOnScroll>

          {savedScenarios.length === 0 ? (
            <div className="cw-white-card mt-10 rounded-3xl p-12 text-center">
              <Database className="mx-auto h-10 w-10 text-[#171717]" />
              <h3 className="mt-4 text-xl font-semibold text-[#171717]">
                {dbConfigured
                  ? "No saved scenarios found yet"
                  : "Connect Neon PostgreSQL to persist scenarios"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-base text-[#52525B]">
                Run an analysis above and save your workload to generate
                shareable links and comparisons.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/scenarios/new"
                  className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                >
                  Create New Scenario
                </Link>
                <Link
                  href="/scenarios?tab=demo"
                  className="cw-btn-light inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                >
                  Explore Demo Scenarios
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {savedScenarios.slice(0, 6).map((sc, idx) => {
                const cost = sc.estimation.recommendation.estimatedMonthlyCost;
                const barWidth = Math.max(
                  12,
                  Math.min(100, Math.round((cost / maxScenarioCost) * 100))
                );
                return (
                  <RevealOnScroll key={sc.id} delayMs={idx * 50}>
                    <TiltCard className="cw-white-card cw-white-card-hover flex h-full flex-col justify-between rounded-2xl p-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-lg bg-[#F4F0FF] px-2.5 py-1 text-xs font-semibold text-[#8B5CF6]">
                            {
                              sc.estimation.recommendation
                                .recommendedServiceModel
                            }{" "}
                            ·{" "}
                            {
                              sc.estimation.recommendation
                                .recommendedDeploymentModel
                            }
                          </span>
                          {sc.isDemo && (
                            <span className="rounded-lg bg-[#EEEEEE] px-2.5 py-1 text-xs font-semibold text-[#171717]">
                              Demo Scenarios
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 text-xl font-semibold text-[#171717]">
                          {sc.name}
                        </h3>
                        {sc.description && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#52525B]">
                            {sc.description}
                          </p>
                        )}

                        <div className="mt-5 flex items-baseline justify-between">
                          <div>
                            <span className="text-xs text-[#71717A]">
                              Est. Monthly Cost
                            </span>
                            <p className="font-mono text-2xl font-bold text-[#171717] tabular-nums">
                              {formatInr(cost)}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-[#71717A]">
                              Users
                            </span>
                            <p className="font-mono text-base font-semibold text-[#171717] tabular-nums">
                              {formatNumber(sc.workload.users)}
                            </p>
                          </div>
                        </div>

                        {/* Mini Visual Cost Bar */}
                        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEF]">
                          <div
                            className="h-full rounded-full bg-[#8B5CF6]"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-6 flex items-center gap-2.5">
                        <Link
                          href={`/scenarios/${sc.id}`}
                          className="cw-btn-dark flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-semibold"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/compare?a=${sc.id}`}
                          className="cw-btn-light rounded-xl px-4 py-2.5 text-sm font-semibold"
                        >
                          Compare
                        </Link>
                      </div>
                    </TiltCard>
                  </RevealOnScroll>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4 — FINAL CTA (Dark Editorial Card inside #FFFFFF) */}
      <section
        aria-labelledby="section-final-cta"
        className="border-t border-[#E5E5E5] bg-[#FFFFFF] py-16 text-[#171717] sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="rounded-3xl border border-[#292929] bg-[#080808] px-6 py-14 text-center text-white sm:px-14 sm:py-16">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Start Designing Today
              </p>
              <h2
                id="section-final-cta"
                className="mt-3 text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl"
              >
                Ready to Make Your Cloud Smarter?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
                Analyse your workload and discover a cleaner, more cost-efficient
                cloud architecture backed by ABES Cloud pricing.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href="#workload-workspace"
                  className="cw-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-base font-semibold"
                >
                  Start Cloud Analysis
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/how-we-decide"
                  className="cw-btn-dark inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-base font-semibold"
                >
                  Explore Decision Rules
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}

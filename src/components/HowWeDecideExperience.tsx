"use client";

import { useState } from "react";
import Link from "next/link";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { TiltCard } from "@/components/TiltCard";
import {
  ABES_CLOUD_RATE_CARD,
  AUTO_SCALING_CONFIG,
  RECOMMENDATION_THRESHOLDS,
} from "@/config/cloudwise";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Cpu,
  Database,
  Layers,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

function DeploymentDiagram({
  type,
}: {
  type: "Public" | "Private" | "Hybrid" | "Community";
}) {
  if (type === "Public") {
    return (
      <svg viewBox="0 0 120 44" className="h-11 w-28" aria-hidden="true">
        <rect
          x="10"
          y="8"
          width="100"
          height="28"
          rx="14"
          fill="#F4F0FF"
          stroke="#8B5CF6"
          strokeWidth="1.5"
        />
        <circle cx="38" cy="22" r="5" fill="#8B5CF6" />
        <circle cx="60" cy="22" r="5" fill="#171717" />
        <circle cx="82" cy="22" r="5" fill="#8B5CF6" />
      </svg>
    );
  }
  if (type === "Private") {
    return (
      <svg viewBox="0 0 120 44" className="h-11 w-28" aria-hidden="true">
        <rect
          x="18"
          y="6"
          width="84"
          height="32"
          rx="8"
          fill="#F7F7F7"
          stroke="#171717"
          strokeWidth="1.5"
          strokeDasharray="4 2"
        />
        <rect x="44" y="14" width="32" height="16" rx="4" fill="#171717" />
        <circle cx="60" cy="22" r="3" fill="#8B5CF6" />
      </svg>
    );
  }
  if (type === "Hybrid") {
    return (
      <svg viewBox="0 0 120 44" className="h-11 w-28" aria-hidden="true">
        <rect
          x="8"
          y="10"
          width="36"
          height="24"
          rx="6"
          fill="#171717"
        />
        <line
          x1="44"
          y1="22"
          x2="76"
          y2="22"
          stroke="#8B5CF6"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <rect
          x="76"
          y="10"
          width="36"
          height="24"
          rx="12"
          fill="#F4F0FF"
          stroke="#8B5CF6"
          strokeWidth="1.5"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 44" className="h-11 w-28" aria-hidden="true">
      <circle cx="32" cy="22" r="10" fill="#F7F7F7" stroke="#171717" strokeWidth="1.5" />
      <circle cx="60" cy="22" r="10" fill="#F4F0FF" stroke="#8B5CF6" strokeWidth="1.5" />
      <circle cx="88" cy="22" r="10" fill="#F7F7F7" stroke="#171717" strokeWidth="1.5" />
      <line x1="42" y1="22" x2="50" y2="22" stroke="#8B5CF6" strokeWidth="1.5" />
      <line x1="70" y1="22" x2="78" y2="22" stroke="#8B5CF6" strokeWidth="1.5" />
    </svg>
  );
}

interface DecisionStage {
  id: string;
  stepNumber: string;
  title: string;
  summary: string;
  rules?: {
    id: string;
    label: string;
    detail: string;
  }[];
}

export function HowWeDecideExperience() {
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({
    "service-model": true,
    "deployment-model": false,
    optimization: false,
  });
  const [showPricingMath, setShowPricingMath] = useState(false);

  const tiers = Object.values(ABES_CLOUD_RATE_CARD.iaasTiers);

  function toggleStage(id: string) {
    setExpandedStages((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const decisionStages: DecisionStage[] = [
    {
      id: "workload-input",
      stepNumber: "01",
      title: "Workload Input",
      summary:
        "Captures user count, 24-hour request curve (req/s), monthly storage GB, outbound data transfer GB, OS-level control, and campus residency.",
    },
    {
      id: "infra-requirements",
      stepNumber: "02",
      title: "Infrastructure Requirements",
      summary:
        "Computes peak traffic, 24-hour average throughput, burst ratio (peak ÷ avg), and computes capacity sizing at a 70% target utilisation.",
    },
    {
      id: "service-model",
      stepNumber: "03",
      title: "Service Model Selection (SM-1 to SM-3)",
      summary:
        "Selects between IaaS, SaaS, and PaaS by checking OS permissions first, then turnkey SaaS cost competitiveness, defaulting to elastic PaaS.",
      rules: [
        {
          id: "SM-1 → IaaS",
          label: "If OS-level control is required",
          detail:
            "Root SSH, custom kernels, or system daemons force full virtual machine virtualization (Small, Medium, or Large IaaS tiers).",
        },
        {
          id: "SM-2 → SaaS",
          label: `If off-campus, peak ≤ ${RECOMMENDATION_THRESHOLDS.saasMaxPeakRps} req/s & SaaS ≤ ${Math.round(
            RECOMMENDATION_THRESHOLDS.saasCostAdvantageRatio * 100
          )}% of PaaS`,
          detail:
            "When per-seat pricing (₹150/user/mo) cleanly undercuts managed compute, storage, and transfer charges, SaaS offers lower TCO.",
        },
        {
          id: "SM-3 → PaaS",
          label: "Otherwise (managed scalable runtime)",
          detail:
            "150 req/s PaaS instances at ₹6/hr automatically scale across hourly surges without VM administration overhead.",
        },
      ],
    },
    {
      id: "deployment-model",
      stepNumber: "04",
      title: "Deployment Model Selection (DM-1 to DM-4)",
      summary:
        "Determines where compute and data should run across Public, Private, Hybrid, or Community cloud boundaries.",
      rules: [
        {
          id: "DM-1 → Hybrid",
          label: `Campus residency + burst > ${RECOMMENDATION_THRESHOLDS.campusBurstRatio}× + peak > ${RECOMMENDATION_THRESHOLDS.hybridBurstPeakRps} req/s`,
          detail:
            "Sensitive institutional databases stay safely on campus while stateless traffic spikes burst elastically to public cloud.",
        },
        {
          id: "DM-2 → Private",
          label: "Campus residency required (predictable load)",
          detail:
            "Keeps both storage and compute inside dedicated campus servers when burst spikes do not justify hybrid offloading.",
        },
        {
          id: "DM-3 → Community",
          label: `Off-campus, no OS lock, users ≥ ${RECOMMENDATION_THRESHOLDS.communityMinUsers}, storage ≥ ${RECOMMENDATION_THRESHOLDS.communityMinStorageGb} GB, burst ≤ ${RECOMMENDATION_THRESHOLDS.communityMaxBurstRatio}×`,
          detail:
            "Steady shared portals pool compliance and storage costs inside an inter-college community cloud.",
        },
        {
          id: "DM-4 → Public",
          label: "Off-campus elastic or fast-growing workloads",
          detail:
            "Unlocks pay-as-you-go scaling, instant capacity provisioning, and zero upfront hardware investment.",
        },
      ],
    },
    {
      id: "optimization",
      stepNumber: "05",
      title: "Cost Optimisation (OPT-1)",
      summary:
        "Evaluates On-Demand, Reserved, PaaS, SaaS, On-Premise, and automatically sweeps every Reserved + On-Demand blend to minimize monthly spend.",
      rules: [
        {
          id: "OPT-1 → Mixed Plan",
          label: "Automated Reserved base + On-Demand burst sweep",
          detail:
            "Sweeps reserved instance counts from 0 to peak capacity, locking steady baseline load at 40% off and serving surges hourly.",
        },
        {
          id: "Auto-Scaling SLA",
          label: `${Math.round(
            AUTO_SCALING_CONFIG.targetUtilisation * 100
          )}% target utilisation · Min ${AUTO_SCALING_CONFIG.minInstances} · ${
            AUTO_SCALING_CONFIG.scaleUpDelayHours
          }h scale-up delay`,
          detail:
            "Simulates every hour over 24 hours to surface monthly compute savings, over-provisioning waste %, and every SLA breach hour.",
        },
      ],
    },
    {
      id: "final-rec",
      stepNumber: "06",
      title: "Final Recommendation",
      summary:
        "Delivers your optimal Service Model, Deployment Topology, monthly cost breakdown, 24h scaling telemetry, and 36-month break-even outlook.",
    },
  ];

  const pricingCards = [
    ...tiers.map((tier) => ({
      category: "Compute · On-Demand IaaS",
      title: tier.name,
      price: `₹${tier.hourlyRate}/hour`,
      detail: `${tier.capacityRps} req/s max · ${Math.round(
        tier.capacityRps * AUTO_SCALING_CONFIG.targetUtilisation
      )} req/s @ 70% SLA target`,
    })),
    {
      category: "Commitment Pricing",
      title: "Reserved IaaS",
      price: "40% discount",
      detail: "Billed continuously for 720 hours/month at 0.6× hourly VM rate.",
    },
    {
      category: "Managed Platform",
      title: "PaaS Instance",
      price: `₹${ABES_CLOUD_RATE_CARD.paas.hourlyRate}/hour`,
      detail: `Per instance · ${ABES_CLOUD_RATE_CARD.paas.capacityRps} req/s auto-scaled without OS management.`,
    },
    {
      category: "Turnkey Software",
      title: "SaaS Subscription",
      price: `₹${ABES_CLOUD_RATE_CARD.saas.monthlyPerUserRate}/user/month`,
      detail: "Per-seat pricing with storage and outbound transfer bundled.",
    },
    {
      category: "Data Tier",
      title: "Managed Storage",
      price: `₹${ABES_CLOUD_RATE_CARD.storage.monthlyPerGbRate}/GB/month`,
      detail: "Applied consistently across IaaS, PaaS, and Mixed cloud models.",
    },
    {
      category: "Egress Bandwidth",
      title: "Data Transfer Out",
      price: `₹${ABES_CLOUD_RATE_CARD.dataTransfer.perGbRate}/GB`,
      detail: "Outbound monthly bandwidth transfer cost.",
    },
    {
      category: "Dedicated Campus Server",
      title: "On-Premise Hardware",
      price: "₹2,40,000 / 36 + ₹3,000/mo",
      detail: "CapEx amortised over 36 months plus ₹3,000/mo power & upkeep.",
    },
  ];

  return (
    <div>
      {/* HERO SECTION — Solid Black (#080808) */}
      <section className="border-b border-[#292929] bg-[#080808] py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="cw-enter inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" />
              Transparent Decision Engine
            </span>

            <h1 className="cw-enter-delay-1 mt-5 text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-white sm:text-6xl">
              How CloudWise{" "}
              <span className="text-[#8B5CF6]">Thinks.</span>
            </h1>

            <p className="cw-enter-delay-2 mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Every recommendation is backed by workload requirements,
              infrastructure economics and intelligent cloud planning.
            </p>

            <div className="cw-enter-delay-3 mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/#workload-workspace"
                className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
              >
                Analyse Your Workload
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#rate-card"
                className="cw-btn-dark inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
              >
                View ABES Pricing
              </a>
            </div>
          </div>

          {/* Clean Visual Recommendation Schematic */}
          <div className="lg:col-span-6">
            <div className="cw-white-card rounded-3xl p-6 text-[#171717] sm:p-8">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <span className="text-sm font-bold text-[#171717]">
                  Recommendation Pipeline
                </span>
                <span className="rounded-full bg-[#F4F0FF] px-3 py-1 text-xs font-semibold text-[#8B5CF6]">
                  Deterministic · Zero Black Boxes
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    step: "1",
                    title: "Workload Signals",
                    value: "Users · 24h Traffic · Storage · Governance",
                    accent: "#111111",
                  },
                  {
                    step: "2",
                    title: "Rule & Cost Evaluation",
                    value: "SM-1..3 · DM-1..4 · ABES Cloud Rate Card",
                    accent: "#8B5CF6",
                  },
                  {
                    step: "3",
                    title: "Optimal Cloud Blueprint",
                    value: "Service Model · Deployment · Mixed Plan · SLA",
                    accent: "#16A34A",
                  },
                ].map((row, idx) => (
                  <div key={row.step}>
                    <div className="flex items-center gap-4 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold text-white"
                        style={{ backgroundColor: row.accent }}
                      >
                        0{row.step}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#171717]">
                          {row.title}
                        </p>
                        <p className="truncate text-xs text-[#52525B]">
                          {row.value}
                        </p>
                      </div>
                    </div>
                    {idx < 2 && (
                      <div className="flex justify-center py-1">
                        <ArrowDown className="h-3.5 w-3.5 text-[#8B5CF6]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1 — UNDERSTAND YOUR WORKLOAD (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-16 text-[#171717] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                Section 01 · Inputs
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#171717] sm:text-5xl">
                Understand Your Workload.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#52525B] sm:text-lg">
                Three clear dimensions shape every architectural recommendation.
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Activity,
                title: "Workload Requirements",
                desc: "Measures concurrent request spikes across all 24 hours alongside total active users, storage volume, and monthly data egress.",
              },
              {
                icon: SlidersHorizontal,
                title: "Infrastructure Control",
                desc: "Captures whether engineers need full root OS privileges and custom system kernels or prefer zero-maintenance managed runtimes.",
              },
              {
                icon: ShieldCheck,
                title: "Data Governance",
                desc: "Applies institutional campus data residency boundaries to isolate sensitive records while still scaling burst compute efficiently.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.title} delayMs={idx * 60}>
                  <TiltCard className="cw-white-card cw-white-card-hover h-full rounded-3xl p-7">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F0FF] text-[#8B5CF6]">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="mt-5 text-2xl font-bold text-[#171717]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-[#52525B]">
                      {item.desc}
                    </p>
                  </TiltCard>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2 — SERVICE MODEL SELECTION (#080808) */}
      <section className="border-t border-[#292929] bg-[#080808] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                  Section 02 · Service Models
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                  Service Model Selection.
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  "OS-level control",
                  "Campus residency",
                  "Peak traffic",
                  "Monthly cost",
                ].map((factor) => (
                  <span
                    key={factor}
                    className="rounded-full border border-[#292929] bg-[#161616] px-3.5 py-1.5 text-xs font-medium text-[#D4D4D8]"
                  >
                    {factor}
                  </span>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[
              {
                name: "IaaS",
                headline: "Your infrastructure, your control.",
                icon: Server,
                trigger: "Triggered when OS-level control is required (SM-1).",
                body: "Best for custom Linux kernels, root SSH daemons, or specialized compute with Reserved and Mixed plan savings.",
                accent: false,
              },
              {
                name: "PaaS",
                headline: "Managed infrastructure that scales with demand.",
                icon: Layers,
                trigger: "Selected for elastic apps without OS overhead (SM-3).",
                body: "Eliminates server patching and runs 150 req/s managed instances at ₹6/hr across variable 24-hour curves.",
                accent: true,
              },
              {
                name: "SaaS",
                headline: "Ready-to-use software with per-user pricing.",
                icon: Cloud,
                trigger: `Best below ${RECOMMENDATION_THRESHOLDS.saasMaxPeakRps} req/s & 90% PaaS cost (SM-2).`,
                body: "Predictable ₹150/user/month licensing with zero infrastructure management when off-campus turnkey fit applies.",
                accent: false,
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <RevealOnScroll key={card.name} delayMs={idx * 60}>
                  <TiltCard
                    className="cw-black-card cw-black-card-hover flex h-full flex-col justify-between rounded-3xl p-7"
                    style={
                      card.accent
                        ? { borderColor: "#8B5CF6", borderWidth: "1.5px" }
                        : undefined
                    }
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#292929] bg-[#080808] text-white">
                          <Icon className="h-5 w-5 text-[#8B5CF6]" />
                        </span>
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                          {card.name}
                        </span>
                      </div>

                      <h3 className="mt-5 text-2xl font-bold text-white">
                        {card.name}
                      </h3>
                      <p className="mt-1 text-base font-medium text-[#C4B5FD]">
                        {card.headline}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                        {card.body}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#292929] pt-4 text-xs font-medium text-white">
                      {card.trigger}
                    </div>
                  </TiltCard>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3 — DEPLOYMENT MODEL (#F7F7F7) */}
      <section className="bg-[#F7F7F7] py-16 text-[#171717] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                Section 03 · Deployment Topology
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#171717] sm:text-5xl">
                Four Ways to Deploy.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#52525B] sm:text-lg">
                Balanced automatically between campus data residency and public
                cloud elasticity.
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                key: "Public" as const,
                title: "Public Cloud",
                desc: "Maximum pay-as-you-go elasticity with zero upfront hardware.",
                ideal: "Consumer web apps & spiky startups.",
              },
              {
                key: "Private" as const,
                title: "Private Cloud",
                desc: "Strict on-campus infrastructure isolation for sensitive data.",
                ideal: "Predictable campus ERPs & regulated labs.",
              },
              {
                key: "Hybrid" as const,
                title: "Hybrid Cloud",
                desc: "Keeps data on campus while bursting peak web spikes to cloud.",
                ideal: "Result portals with >1.8× burst & >250 req/s.",
              },
              {
                key: "Community" as const,
                title: "Community Cloud",
                desc: "Shared consortium infrastructure pooling storage across campuses.",
                ideal: "Steady inter-college research grids.",
              },
            ].map((dep, idx) => (
              <RevealOnScroll key={dep.key} delayMs={idx * 50}>
                <TiltCard className="cw-white-card cw-white-card-hover flex h-full flex-col justify-between rounded-3xl p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <DeploymentDiagram type={dep.key} />
                    </div>
                    <h3 className="mt-5 text-xl font-bold text-[#171717]">
                      {dep.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                      {dep.desc}
                    </p>
                  </div>
                  <p className="mt-5 border-t border-[#E5E5E5] pt-3 text-xs font-semibold text-[#171717]">
                    Ideal for:{" "}
                    <span className="font-normal text-[#52525B]">
                      {dep.ideal}
                    </span>
                  </p>
                </TiltCard>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — INTERACTIVE DECISION FLOW (#FFFFFF) */}
      <section
        id="autoscaling"
        className="bg-[#FFFFFF] py-16 text-[#171717] sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                Section 04 · Interactive Pipeline
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#171717] sm:text-5xl">
                Step-by-Step Decision Flow.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-base text-[#52525B] sm:text-lg">
                Expand any stage to inspect the exact deterministic thresholds
                powering CloudWise.
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-10 space-y-3">
            {decisionStages.map((stage, idx) => {
              const hasRules = Boolean(stage.rules && stage.rules.length > 0);
              const isOpen = Boolean(expandedStages[stage.id]);
              return (
                <div key={stage.id}>
                  <div className="cw-white-card overflow-hidden rounded-2xl transition-all">
                    <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center sm:p-6">
                      <div className="flex items-start gap-4">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#080808] font-mono text-xs font-bold text-white">
                          {stage.stepNumber}
                        </span>
                        <div>
                          <h3 className="text-lg font-bold text-[#171717]">
                            {stage.title}
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-[#52525B]">
                            {stage.summary}
                          </p>
                        </div>
                      </div>

                      {hasRules && (
                        <button
                          type="button"
                          onClick={() => toggleStage(stage.id)}
                          aria-expanded={isOpen}
                          className="cw-btn-light inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl px-4 py-2 text-xs font-semibold sm:self-center"
                        >
                          {isOpen ? (
                            <>
                              Hide Rules
                              <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Inspect Rules
                              <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {hasRules && isOpen && stage.rules && (
                      <div className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-5 py-4 sm:px-6">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {stage.rules.map((r) => (
                            <div
                              key={r.id}
                              className="rounded-xl border border-[#E5E5E5] bg-white p-4"
                            >
                              <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
                                <span className="font-mono text-xs font-bold text-[#8B5CF6]">
                                  {r.id}
                                </span>
                              </div>
                              <p className="mt-1.5 text-sm font-semibold text-[#171717]">
                                {r.label}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                                {r.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {idx < decisionStages.length - 1 && (
                    <div className="flex justify-center py-1">
                      <ArrowDown className="h-4 w-4 text-[#8B5CF6]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5 — ABES CLOUD PRICING (#F7F7F7) */}
      <section
        id="rate-card"
        className="border-t border-[#E5E5E5] bg-[#F7F7F7] py-16 text-[#171717] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                  Section 05 · Rate Card
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#171717] sm:text-5xl">
                  ABES Cloud Pricing.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#52525B] sm:text-lg">
                  Standardised monthly rates powering every cost calculation and
                  chart across CloudWise.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPricingMath((v) => !v)}
                aria-expanded={showPricingMath}
                className="cw-btn-light inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                {showPricingMath ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    Hide Formulas
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    Inspect Scaling &amp; Break-Even Math
                  </>
                )}
              </button>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pricingCards.map((item, idx) => (
              <RevealOnScroll key={item.title} delayMs={idx * 35}>
                <TiltCard className="cw-white-card cw-white-card-hover flex h-full flex-col justify-between rounded-2xl p-6">
                  <div>
                    <span className="text-xs font-semibold text-[#71717A]">
                      {item.category}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-[#171717]">
                      {item.title}
                    </h3>
                    <p className="mt-3 font-mono text-2xl font-bold text-[#171717] tabular-nums sm:text-3xl">
                      {item.price}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-[#F4F4F5] pt-3 text-sm text-[#52525B]">
                    {item.detail}
                  </p>
                </TiltCard>
              </RevealOnScroll>
            ))}
          </div>

          {showPricingMath && (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="cw-white-card rounded-2xl p-6">
                <h3 className="flex items-center gap-2 text-lg font-bold text-[#171717]">
                  <Cpu className="h-5 w-5 text-[#8B5CF6]" />
                  Auto-Scaling &amp; SLA Breach Formula
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#52525B]">
                  <li>
                    <strong className="text-[#171717]">Required Instances:</strong>{" "}
                    <code className="rounded bg-[#F7F7F7] px-2 py-0.5 font-mono text-xs text-[#171717]">
                      max(1, ceil(req/s / (capacity × 0.70)))
                    </code>
                  </li>
                  <li>
                    <strong className="text-[#171717]">1-Hour Delay:</strong>{" "}
                    Scale-ups serve load from the next hour; hours with{" "}
                    <code className="font-mono text-xs text-[#171717]">
                      active &lt; required
                    </code>{" "}
                    trigger SLA breach alerts.
                  </li>
                  <li>
                    <strong className="text-[#171717]">Waste Avoided %:</strong>{" "}
                    Compares 24h dynamic instance-hours against running peak
                    capacity continuously for 24 hours.
                  </li>
                </ul>
              </div>

              <div className="cw-white-card rounded-2xl p-6">
                <h3 className="flex items-center gap-2 text-lg font-bold text-[#171717]">
                  <Database className="h-5 w-5 text-[#8B5CF6]" />
                  Mixed Plan &amp; Break-Even Formula
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#52525B]">
                  <li>
                    <strong className="text-[#171717]">Mixed Sweep:</strong>{" "}
                    Evaluates every reserved baseline{" "}
                    <code className="font-mono text-xs text-[#8B5CF6]">
                      R ∈ [0..Peak]
                    </code>{" "}
                    plus hourly on-demand burst above R.
                  </li>
                  <li>
                    <strong className="text-[#171717]">
                      36-Month Break-Even:
                    </strong>{" "}
                    Plots On-Premise{" "}
                    <code className="font-mono text-xs text-[#171717]">
                      ₹2,40,000 + ₹3,000 × m
                    </code>{" "}
                    against cumulative cloud cost for months 1 to 36.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6 — FINAL RECOMMENDATION CTA (#080808) */}
      <section className="border-t border-[#292929] bg-[#080808] py-16 text-white sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <RevealOnScroll>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#161616] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
              Ready to Evaluate
            </span>
            <h2 className="mt-5 text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              Turn Your Workload Into Clear Advice.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Test your traffic curve against every ABES Cloud pricing option,
              detect scaling SLA bottlenecks, and save your architecture plan.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/#workload-workspace"
                className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold sm:text-base"
              >
                Analyse Your Workload
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/scenarios"
                className="cw-btn-dark inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold sm:text-base"
              >
                Explore Scenarios
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}

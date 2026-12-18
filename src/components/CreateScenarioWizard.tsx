"use client";

import { useMemo, useState } from "react";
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
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ChartWrapper } from "@/components/ChartWrapper";
import { TiltCard } from "@/components/TiltCard";
import { useToast } from "@/components/ToastProvider";
import { ABES_CLOUD_RATE_CARD, type IaasTierKey } from "@/config/cloudwise";
import { formatInr, formatNumber } from "@/lib/format";
import type {
  EstimationResult,
  SavedScenarioRecord,
  WorkloadInput,
} from "@/lib/types";
import { saveScenarioSchema, workloadInputSchema } from "@/lib/validation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  GitCompareArrows,
  HardDrive,
  Layers,
  Loader2,
  Lock,
  Network,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const CATEGORIES = [
  "Academic Portal",
  "Web Application",
  "AI / ML Compute",
  "Retail & E-Commerce",
  "High-Burst Event",
  "Enterprise SaaS",
  "Custom Infrastructure",
] as const;

const CURVE_PATTERNS = [
  {
    id: "daytime",
    label: "Daytime Campus",
    subtitle: "Steady daytime academic load, quiet nights",
    curve: [
      15, 10, 8, 8, 12, 25, 60, 110, 180, 220, 240, 230, 190, 210, 235, 210,
      165, 120, 95, 75, 55, 40, 25, 18,
    ],
  },
  {
    id: "examBurst",
    label: "Dual Exam Peak",
    subtitle: "Sharp 10 AM & 4 PM burst login surges",
    curve: [
      20, 15, 12, 12, 15, 30, 85, 140, 220, 480, 520, 310, 190, 160, 210, 460,
      390, 210, 130, 90, 65, 45, 30, 22,
    ],
  },
  {
    id: "steady",
    label: "Flat Steady",
    subtitle: "Constant 120 req/s round-the-clock",
    curve: new Array(24).fill(120),
  },
  {
    id: "nightBatch",
    label: "Night Batch ETL",
    subtitle: "Heavy overnight batch processing jobs",
    curve: [
      260, 310, 340, 320, 240, 130, 60, 45, 40, 45, 50, 55, 55, 50, 45, 40, 45,
      50, 65, 85, 120, 175, 220, 250,
    ],
  },
];

const STEPS = [
  { id: 1, title: "Scenario Details", short: "Details" },
  { id: 2, title: "Workload Configuration", short: "Workload" },
  { id: 3, title: "Governance", short: "Governance" },
  { id: 4, title: "Traffic Pattern", short: "Traffic" },
  { id: 5, title: "Review & Analyse", short: "Review" },
] as const;

function curvesMatch(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function CreateScenarioWizard({
  dbConfigured,
}: {
  dbConfigured: boolean;
}) {
  const { showToast } = useToast();

  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);

  const [workload, setWorkload] = useState<WorkloadInput>({
    users: 1200,
    storageGb: 400,
    dataTransferGb: 600,
    iaasTier: "small",
    osControlRequired: false,
    dataMustRemainOnCampus: false,
    trafficCurve: [...CURVE_PATTERNS[0].curve],
  });

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [analysisPhase, setAnalysisPhase] = useState<
    "idle" | "analysing" | "ready"
  >("idle");
  const [estimation, setEstimation] = useState<EstimationResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState<SavedScenarioRecord | null>(
    null
  );
  const [copiedUrl, setCopiedUrl] = useState(false);

  const tierEntries = Object.values(ABES_CLOUD_RATE_CARD.iaasTiers);

  const chartData = useMemo(
    () =>
      workload.trafficCurve.map((rps, hour) => ({
        hourLabel: `${String(hour).padStart(2, "0")}:00`,
        rps,
      })),
    [workload.trafficCurve]
  );

  const peakRps = Math.max(...workload.trafficCurve);
  const avgRps = Math.round(
    workload.trafficCurve.reduce((acc, v) => acc + v, 0) / 24
  );
  const isCustomCurve = !CURVE_PATTERNS.some((p) =>
    curvesMatch(p.curve, workload.trafficCurve)
  );

  function buildFinalDescription(): string | null {
    const cleanDesc = description.trim();
    const prefixed = cleanDesc
      ? `[${category}] ${cleanDesc}`
      : `[${category}] Custom workload profile`;
    return prefixed.slice(0, 300);
  }

  function validateCurrentStep(targetStep: number): boolean {
    setFieldError(null);
    if (step === 1 && targetStep > 1) {
      if (name.trim().length < 2) {
        setFieldError("Scenario name must be at least 2 characters.");
        return false;
      }
      if (name.trim().length > 100) {
        setFieldError("Scenario name cannot exceed 100 characters.");
        return false;
      }
    }
    if (step === 2 && targetStep > 2) {
      const parsed = workloadInputSchema.safeParse(workload);
      if (!parsed.success) {
        setFieldError(parsed.error.issues[0]?.message ?? "Invalid workload.");
        return false;
      }
    }
    if (step === 4 && targetStep > 4) {
      const parsed = workloadInputSchema.safeParse(workload);
      if (!parsed.success) {
        setFieldError(
          parsed.error.issues[0]?.message ?? "Invalid 24-hour traffic curve."
        );
        return false;
      }
    }
    return true;
  }

  function goToStep(target: number) {
    if (target < 1 || target > 5) return;
    if (!validateCurrentStep(target)) return;
    setStep(target);
  }

  async function runAnalysis() {
    setFieldError(null);
    const nameCheck = saveScenarioSchema.safeParse({
      name,
      description: buildFinalDescription(),
      workload,
    });
    if (!nameCheck.success) {
      setFieldError(
        nameCheck.error.issues[0]?.message ?? "Please review your inputs."
      );
      return;
    }

    setAnalysisPhase("analysing");
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nameCheck.data.workload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to analyse workload.");
      }
      setEstimation(json.estimation as EstimationResult);
      setAnalysisPhase("ready");
      showToast("Workload analysed with ABES Cloud engine.", "success");
    } catch (err) {
      setAnalysisPhase("idle");
      const msg =
        err instanceof Error ? err.message : "Failed to analyse workload.";
      setFieldError(msg);
      showToast(msg, "error");
    }
  }

  async function handleSaveScenario() {
    setFieldError(null);
    const parsed = saveScenarioSchema.safeParse({
      name,
      description: buildFinalDescription(),
      workload,
    });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? "Please complete scenario details."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to save scenario to Neon.");
      }
      const created = json.scenario as SavedScenarioRecord;
      setSavedRecord(created);
      setEstimation(created.estimation);
      showToast(`Saved "${created.name}" to Neon PostgreSQL.`, "success");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to save scenario.";
      setFieldError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  async function copyShareUrl() {
    if (!savedRecord) return;
    const shareUrl = `${window.location.origin}/scenario/${savedRecord.id}`;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedUrl(true);
    showToast("Shareable link copied to clipboard.", "success");
    setTimeout(() => setCopiedUrl(false), 2000);
  }

  function updateHourValue(hour: number, raw: string) {
    const val = Math.max(0, Math.min(100000, Number(raw) || 0));
    setWorkload((prev) => {
      const nextCurve = [...prev.trafficCurve];
      nextCurve[hour] = val;
      return { ...prev, trafficCurve: nextCurve };
    });
  }

  function scaleCurve(factor: number) {
    setWorkload((prev) => ({
      ...prev,
      trafficCurve: prev.trafficCurve.map((v) =>
        Math.max(1, Math.round(v * factor))
      ),
    }));
  }

  // SAVED SUCCESS SCREEN
  if (savedRecord) {
    const sharePath = `/scenario/${savedRecord.id}`;
    return (
      <div className="min-h-screen bg-[#080808] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="cw-enter rounded-3xl border border-[#292929] bg-[#111111] p-8 sm:p-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#16A34A]/40 bg-[#16A34A]/15 px-3.5 py-1.5 text-xs font-semibold text-[#86EFAC]">
              <CheckCircle2 className="h-4 w-4" />
              Persisted in Neon PostgreSQL
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              {savedRecord.name}
            </h1>
            <p className="mt-3 text-base text-[#A1A1AA]">
              Your custom workload scenario has been evaluated against the ABES
              Cloud rate card and saved permanently with a shareable URL.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <TiltCard className="cw-black-card rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Recommended Architecture
                </p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {savedRecord.estimation.recommendation.recommendedServiceModel}{" "}
                  ·{" "}
                  {
                    savedRecord.estimation.recommendation
                      .recommendedDeploymentModel
                  }
                </p>
                <p className="mt-1 text-xs text-[#8B5CF6]">
                  {
                    savedRecord.estimation.recommendation
                      .recommendedCostOptionLabel
                  }
                </p>
              </TiltCard>

              <TiltCard className="cw-black-card rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Estimated Monthly Cost
                </p>
                <p className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                  {formatInr(
                    savedRecord.estimation.recommendation.estimatedMonthlyCost
                  )}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Compute + Storage + Transfer
                </p>
              </TiltCard>

              <TiltCard className="cw-black-card rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Elasticity &amp; SLA
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-[#16A34A] tabular-nums">
                  Save{" "}
                  {formatInr(savedRecord.estimation.autoScaling.monthlySavings)}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {savedRecord.estimation.autoScaling.slaBreachCount} SLA breach
                  hours detected
                </p>
              </TiltCard>
            </div>

            {/* Shareable URL Box */}
            <div className="mt-8 rounded-2xl border border-[#292929] bg-[#161616] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Shareable Scenario URL
              </p>
              <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <code className="break-all font-mono text-sm text-[#C4B5FD]">
                  {sharePath}
                </code>
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className="cw-btn-light inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-4 w-4 text-[#16A34A]" />
                      Copied URL
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Share URL
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/scenarios/${savedRecord.id}`}
                className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                View Scenario
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/compare?a=${savedRecord.id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#161616] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#8B5CF6]"
              >
                <GitCompareArrows className="h-4 w-4 text-[#8B5CF6]" />
                Compare Scenario
              </Link>
              <Link
                href="/scenarios"
                className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-transparent px-6 py-3 text-sm font-semibold text-[#A1A1AA] transition-colors hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Saved Scenarios
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      {/* Black Intro Header */}
      <section className="border-b border-[#292929] bg-[#080808] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/scenarios"
            className="cw-enter inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-4 py-1.5 text-xs font-semibold text-[#A1A1AA] transition-colors hover:border-[#8B5CF6] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#8B5CF6]" />
            Back to Saved Scenarios
          </Link>

          <h1 className="cw-enter-delay-1 mt-5 text-3xl font-bold tracking-[-0.04em] text-white sm:text-5xl">
            Create Custom Cloud Scenario
            <span className="text-[#8B5CF6]">.</span>
          </h1>
          <p className="cw-enter-delay-2 mt-3 max-w-2xl text-base text-[#A1A1AA]">
            Configure workload size, compliance boundaries, and 24-hour request
            traffic, then run live ABES Cloud analysis and persist directly to
            Neon PostgreSQL.
          </p>

          {/* 5-Step Bar */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {STEPS.map((s) => {
              const active = step === s.id;
              const completed = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                    active
                      ? "border-[#8B5CF6] bg-[#161616] text-white shadow-[0_0_0_1px_#8B5CF6]"
                      : completed
                        ? "border-[#292929] bg-[#111111] text-white hover:border-[#8B5CF6]/50"
                        : "border-[#292929] bg-[#0D0D0D] text-[#71717A] hover:text-[#A1A1AA]"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      active
                        ? "bg-[#8B5CF6] text-white"
                        : completed
                          ? "bg-[#16A34A] text-white"
                          : "bg-[#222222] text-[#A1A1AA]"
                    }`}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" /> : s.id}
                  </span>
                  <span className="truncate text-xs font-semibold">
                    {s.short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean White Step Card */}
      <section className="py-10 text-[#171717] sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {!dbConfigured && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-5 py-4 text-sm text-[#92400E]">
              <Database className="h-5 w-5 shrink-0 text-[#D97706]" />
              <span>
                <code className="font-mono font-semibold">DATABASE_URL</code> is
                not configured. You can analyse your workload, but saving to
                Neon PostgreSQL requires configuring your connection string.
              </span>
            </div>
          )}

          {fieldError && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-5 py-4 text-sm font-medium text-[#E11D48]">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{fieldError}</span>
            </div>
          )}

          <div className="cw-white-card rounded-3xl p-6 sm:p-10">
            {/* STEP 1 — SCENARIO DETAILS */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                    Step 1 of 5
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#171717] sm:text-3xl">
                    Scenario Details
                  </h2>
                  <p className="mt-1 text-sm text-[#52525B]">
                    Give your workload architecture scenario a recognizable name
                    and domain category.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="scenario-name-input"
                      className="block text-sm font-semibold text-[#171717]"
                    >
                      Scenario Name <span className="text-[#E11D48]">*</span>
                    </label>
                    <input
                      id="scenario-name-input"
                      type="text"
                      maxLength={100}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setFieldError(null);
                      }}
                      placeholder="e.g., ABES Hackathon Registration Portal"
                      className="mt-2 w-full rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-base text-[#171717] outline-none transition-colors focus:border-[#8B5CF6] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="scenario-desc-input"
                      className="block text-sm font-semibold text-[#171717]"
                    >
                      Short Description
                    </label>
                    <textarea
                      id="scenario-desc-input"
                      rows={3}
                      maxLength={240}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Summarize expected traffic behavior, compliance goals, or target users..."
                      className="mt-2 w-full rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm text-[#171717] outline-none transition-colors focus:border-[#8B5CF6] focus:bg-white"
                    />
                  </div>

                  <div>
                    <span className="block text-sm font-semibold text-[#171717]">
                      Workload Category
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => {
                        const active = category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategory(cat)}
                            className={`rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                              active
                                ? "border-[#8B5CF6] bg-[#F4F0FF] text-[#7C3AED]"
                                : "border-[#E5E5E5] bg-white text-[#52525B] hover:border-[#171717] hover:text-[#171717]"
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 — WORKLOAD CONFIGURATION */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                    Step 2 of 5
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#171717] sm:text-3xl">
                    Workload Configuration
                  </h2>
                  <p className="mt-1 text-sm text-[#52525B]">
                    Define expected user scale, persistent storage, outbound data
                    transfer, and target IaaS VM capacity tier.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-5">
                    <label
                      htmlFor="wiz-users"
                      className="flex items-center gap-2 text-sm font-semibold text-[#171717]"
                    >
                      <Users className="h-4 w-4 text-[#8B5CF6]" />
                      Number of Users
                    </label>
                    <input
                      id="wiz-users"
                      type="number"
                      min={1}
                      max={1000000}
                      value={workload.users}
                      onChange={(e) =>
                        setWorkload((prev) => ({
                          ...prev,
                          users: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      className="mt-3 w-full rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5 font-mono text-lg font-bold text-[#171717] outline-none focus:border-[#8B5CF6]"
                    />
                    <p className="mt-2 text-xs text-[#71717A]">
                      Drives SaaS cost (₹{ABES_CLOUD_RATE_CARD.saas.monthlyPerUserRate}/user/mo)
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-5">
                    <label
                      htmlFor="wiz-storage"
                      className="flex items-center gap-2 text-sm font-semibold text-[#171717]"
                    >
                      <HardDrive className="h-4 w-4 text-[#8B5CF6]" />
                      Storage (GB)
                    </label>
                    <input
                      id="wiz-storage"
                      type="number"
                      min={0}
                      max={1000000}
                      value={workload.storageGb}
                      onChange={(e) =>
                        setWorkload((prev) => ({
                          ...prev,
                          storageGb: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="mt-3 w-full rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5 font-mono text-lg font-bold text-[#171717] outline-none focus:border-[#8B5CF6]"
                    />
                    <p className="mt-2 text-xs text-[#71717A]">
                      ABES rate: ₹{ABES_CLOUD_RATE_CARD.storage.monthlyPerGbRate}/GB-month
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-5">
                    <label
                      htmlFor="wiz-transfer"
                      className="flex items-center gap-2 text-sm font-semibold text-[#171717]"
                    >
                      <Network className="h-4 w-4 text-[#8B5CF6]" />
                      Data Transfer Out (GB)
                    </label>
                    <input
                      id="wiz-transfer"
                      type="number"
                      min={0}
                      max={1000000}
                      value={workload.dataTransferGb}
                      onChange={(e) =>
                        setWorkload((prev) => ({
                          ...prev,
                          dataTransferGb: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        }))
                      }
                      className="mt-3 w-full rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5 font-mono text-lg font-bold text-[#171717] outline-none focus:border-[#8B5CF6]"
                    />
                    <p className="mt-2 text-xs text-[#71717A]">
                      ABES rate: ₹{ABES_CLOUD_RATE_CARD.dataTransfer.perGbRate}/GB egress
                    </p>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#171717]">
                    IaaS Instance Tier (Auto-Scaling &amp; Compute Baseline)
                  </span>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {tierEntries.map((t) => {
                      const active = (workload.iaasTier ?? "small") === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setWorkload((prev) => ({
                              ...prev,
                              iaasTier: t.id as IaasTierKey,
                            }))
                          }
                          className={`rounded-2xl border p-5 text-left transition-all ${
                            active
                              ? "border-[#8B5CF6] bg-[#F4F0FF] shadow-[0_0_0_1px_#8B5CF6]"
                              : "border-[#E5E5E5] bg-white hover:border-[#171717]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-base font-bold text-[#171717]">
                              {t.name}
                            </span>
                            {active && (
                              <CheckCircle2 className="h-4 w-4 text-[#8B5CF6]" />
                            )}
                          </div>
                          <p className="mt-2 font-mono text-lg font-bold text-[#8B5CF6]">
                            ₹{t.hourlyRate}/hr
                          </p>
                          <p className="mt-1 text-xs text-[#52525B]">
                            Capacity: {t.capacityRps} req/s ·{" "}
                            {Math.round(t.capacityRps * 0.7)} req/s @ 70% target
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 — GOVERNANCE */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                    Step 3 of 5
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#171717] sm:text-3xl">
                    Control &amp; Compliance Constraints
                  </h2>
                  <p className="mt-1 text-sm text-[#52525B]">
                    These rules directly determine whether CloudWise recommends
                    IaaS, PaaS, or SaaS, and Public, Private, Hybrid, or Community
                    deployment.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      setWorkload((prev) => ({
                        ...prev,
                        osControlRequired: !prev.osControlRequired,
                      }))
                    }
                    className={`rounded-2xl border p-6 text-left transition-all ${
                      workload.osControlRequired
                        ? "border-[#8B5CF6] bg-[#F4F0FF]"
                        : "border-[#E5E5E5] bg-[#F7F7F7] hover:border-[#171717]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#171717] shadow-sm">
                        <Cpu className="h-5 w-5 text-[#8B5CF6]" />
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          workload.osControlRequired
                            ? "bg-[#8B5CF6] text-white"
                            : "bg-[#E5E5E5] text-[#52525B]"
                        }`}
                      >
                        {workload.osControlRequired ? "YES — Required" : "NO — Managed"}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#171717]">
                      OS-Level Control Required
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                      Enable if your workload needs root SSH access, custom
                      Linux kernels, CUDA drivers, or system-level daemons.
                      Forces <strong>IaaS</strong> service model.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setWorkload((prev) => ({
                        ...prev,
                        dataMustRemainOnCampus: !prev.dataMustRemainOnCampus,
                      }))
                    }
                    className={`rounded-2xl border p-6 text-left transition-all ${
                      workload.dataMustRemainOnCampus
                        ? "border-[#8B5CF6] bg-[#F4F0FF]"
                        : "border-[#E5E5E5] bg-[#F7F7F7] hover:border-[#171717]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#171717] shadow-sm">
                        {workload.dataMustRemainOnCampus ? (
                          <Lock className="h-5 w-5 text-[#8B5CF6]" />
                        ) : (
                          <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
                        )}
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          workload.dataMustRemainOnCampus
                            ? "bg-[#8B5CF6] text-white"
                            : "bg-[#E5E5E5] text-[#52525B]"
                        }`}
                      >
                        {workload.dataMustRemainOnCampus
                          ? "YES — On Campus"
                          : "NO — Cloud Eligible"}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#171717]">
                      Data Must Remain On Campus
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                      Enable for institutional data sovereignty mandates.
                      Selects <strong>Private Cloud</strong> for steady loads or{" "}
                      <strong>Hybrid Cloud</strong> when burst demand spikes.
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 — TRAFFIC PATTERN */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                      Step 4 of 5
                    </span>
                    <h2 className="mt-1 text-2xl font-bold text-[#171717] sm:text-3xl">
                      24-Hour Traffic Pattern
                    </h2>
                    <p className="mt-1 text-sm text-[#52525B]">
                      Choose a preset traffic pattern or customize any of the 24
                      hourly req/s values. Peak:{" "}
                      <strong className="font-mono text-[#171717]">
                        {peakRps} req/s
                      </strong>{" "}
                      · Avg:{" "}
                      <strong className="font-mono text-[#171717]">
                        {avgRps} req/s
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scaleCurve(0.75)}
                      className="cw-btn-light rounded-lg px-3 py-1.5 font-mono text-xs font-semibold"
                    >
                      0.75x Scale
                    </button>
                    <button
                      type="button"
                      onClick={() => scaleCurve(1.5)}
                      className="cw-btn-light rounded-lg px-3 py-1.5 font-mono text-xs font-semibold"
                    >
                      1.5x Scale
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {CURVE_PATTERNS.map((pattern) => {
                    const active = curvesMatch(
                      pattern.curve,
                      workload.trafficCurve
                    );
                    return (
                      <button
                        key={pattern.id}
                        type="button"
                        onClick={() =>
                          setWorkload((prev) => ({
                            ...prev,
                            trafficCurve: [...pattern.curve],
                          }))
                        }
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? "border-[#8B5CF6] bg-[#F4F0FF]"
                            : "border-[#E5E5E5] bg-[#F7F7F7] hover:border-[#171717]"
                        }`}
                      >
                        <p className="text-sm font-bold text-[#171717]">
                          {pattern.label}
                        </p>
                        <p className="mt-1 text-xs text-[#52525B]">
                          {pattern.subtitle}
                        </p>
                      </button>
                    );
                  })}

                  <div
                    className={`rounded-2xl border p-4 text-left ${
                      isCustomCurve
                        ? "border-[#8B5CF6] bg-[#F4F0FF]"
                        : "border-[#E5E5E5] bg-white opacity-75"
                    }`}
                  >
                    <p className="text-sm font-bold text-[#171717]">
                      Custom 24h Curve
                    </p>
                    <p className="mt-1 text-xs text-[#52525B]">
                      Active automatically when you edit hourly inputs below.
                    </p>
                  </div>
                </div>

                {/* Live Smooth Traffic Curve */}
                <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
                  <ChartWrapper heightClass="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="wizTrafficGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#8B5CF6"
                              stopOpacity={0.28}
                            />
                            <stop
                              offset="100%"
                              stopColor="#8B5CF6"
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#EFEFEF"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="hourLabel"
                          tick={{ fontSize: 11, fill: "#71717A" }}
                          tickLine={false}
                          interval={2}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: "#71717A" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "12px",
                            border: "1px solid #E5E5E5",
                            fontSize: "12px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="rps"
                          name="Requests/sec"
                          stroke="#8B5CF6"
                          strokeWidth={2.5}
                          fill="url(#wizTrafficGrad)"
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </ChartWrapper>
                </div>

                {/* All 24 Hourly Inputs */}
                <div>
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                    Edit All 24 Hourly Traffic Values (req/s)
                  </p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
                    {workload.trafficCurve.map((val, idx) => (
                      <label
                        key={idx}
                        className="rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-2 text-center focus-within:border-[#8B5CF6] focus-within:bg-white"
                      >
                        <span className="block font-mono text-[10px] font-semibold text-[#71717A]">
                          {String(idx).padStart(2, "0")}:00
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          value={val}
                          onChange={(e) => updateHourValue(idx, e.target.value)}
                          className="mt-1 w-full bg-transparent text-center font-mono text-sm font-bold text-[#171717] outline-none"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5 — REVIEW & ANALYSE */}
            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                    Step 5 of 5
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#171717] sm:text-3xl">
                    Review &amp; Run Intelligence Engine
                  </h2>
                  <p className="mt-1 text-sm text-[#52525B]">
                    Verify your entered configuration, then run live cost &amp;
                    auto-scaling evaluation or save directly to Neon PostgreSQL.
                  </p>
                </div>

                {/* Review Summary Grid */}
                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-6 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                      Scenario Title &amp; Category
                    </p>
                    <p className="mt-1 text-base font-bold text-[#171717]">
                      {name.trim() || "Untitled Scenario"}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#8B5CF6]">
                      {category}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                      Scale &amp; Bandwidth
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-[#171717]">
                      {formatNumber(workload.users)} users ·{" "}
                      {formatNumber(workload.storageGb)} GB ·{" "}
                      {formatNumber(workload.dataTransferGb)} GB out
                    </p>
                    <p className="mt-1 text-xs text-[#52525B]">
                      Peak {peakRps} req/s · Avg {avgRps} req/s · IaaS{" "}
                      {workload.iaasTier}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                      Governance Rules
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#171717]">
                      OS Control:{" "}
                      {workload.osControlRequired ? "Required" : "Not needed"}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#171717]">
                      Campus Residency:{" "}
                      {workload.dataMustRemainOnCampus
                        ? "Strict Campus"
                        : "Cloud Flexible"}
                    </p>
                  </div>
                </div>

                {/* Review Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={runAnalysis}
                    disabled={analysisPhase === "analysing"}
                    className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
                  >
                    {analysisPhase === "analysing" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Analysing Workload...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Analyse Workload
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveScenario}
                    disabled={saving || !dbConfigured}
                    className="cw-btn-dark inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving to Neon...
                      </>
                    ) : (
                      <>
                        <Database className="h-4 w-4" />
                        Save Scenario
                      </>
                    )}
                  </button>
                </div>

                {/* Live Analysing Progress Indicator */}
                {analysisPhase === "analysing" && (
                  <div className="rounded-2xl border border-[#8B5CF6]/40 bg-[#F4F0FF] p-6">
                    <div className="flex items-center gap-3 text-sm font-semibold text-[#7C3AED]">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Evaluating 24-hour elasticity, SLA breaches &amp; ABES Cloud
                      rate card via POST /api/estimate...
                    </div>
                  </div>
                )}

                {/* Live Analysis Reveal Card */}
                {analysisPhase === "ready" && estimation && (
                  <div className="cw-enter space-y-5 rounded-3xl border border-[#292929] bg-[#080808] p-6 text-white sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                          Live Engine Results
                        </span>
                        <h3 className="mt-1 text-2xl font-bold text-white">
                          Architecture Recommendation Revealed
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveScenario}
                        disabled={saving || !dbConfigured}
                        className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
                      >
                        {saving ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Database className="h-4 w-4" />
                        )}
                        Save Scenario to Neon
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="cw-black-card rounded-2xl p-4">
                        <p className="text-xs font-semibold uppercase text-[#A1A1AA]">
                          Service Model
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-white">
                          <Layers className="h-5 w-5 text-[#8B5CF6]" />
                          {estimation.recommendation.recommendedServiceModel}
                        </p>
                      </div>

                      <div className="cw-black-card rounded-2xl p-4">
                        <p className="text-xs font-semibold uppercase text-[#A1A1AA]">
                          Deployment
                        </p>
                        <p className="mt-2 text-2xl font-bold text-white">
                          {estimation.recommendation.recommendedDeploymentModel}
                        </p>
                      </div>

                      <div className="cw-black-card rounded-2xl p-4">
                        <p className="text-xs font-semibold uppercase text-[#A1A1AA]">
                          Est. Monthly Cost
                        </p>
                        <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                          <AnimatedCounter
                            value={
                              estimation.recommendation.estimatedMonthlyCost
                            }
                            formatter={formatInr}
                          />
                        </p>
                      </div>

                      <div className="cw-black-card rounded-2xl p-4">
                        <p className="text-xs font-semibold uppercase text-[#A1A1AA]">
                          Scaling Insight
                        </p>
                        <p className="mt-2 flex items-center gap-1.5 font-mono text-xl font-bold text-[#16A34A] tabular-nums">
                          <Activity className="h-5 w-5" />
                          Save {formatInr(estimation.autoScaling.monthlySavings)}
                        </p>
                        <p className="mt-0.5 text-xs text-[#A1A1AA]">
                          {estimation.autoScaling.slaBreachCount} SLA breach hrs
                          · {estimation.autoScaling.overProvisioningWastePct}%
                          waste
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#292929] bg-[#111111] p-4 text-sm text-[#D4D4D8]">
                      <p className="font-semibold text-white">
                        Why this architecture fits:
                      </p>
                      <p className="mt-1">
                        {estimation.recommendation.serviceRationale[0]}
                      </p>
                      <p className="mt-1 text-[#A1A1AA]">
                        {estimation.recommendation.deploymentRationale[0]}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-[#E5E5E5] pt-6">
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                disabled={step === 1}
                className="cw-btn-light inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>

              {step < 5 && (
                <button
                  type="button"
                  onClick={() => goToStep(step + 1)}
                  className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

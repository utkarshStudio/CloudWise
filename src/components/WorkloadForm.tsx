"use client";

import { useState } from "react";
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
import { CustomScenarioModal } from "./CustomScenarioModal";
import { useToast } from "./ToastProvider";
import {
  ABES_CLOUD_RATE_CARD,
  WORKLOAD_PRESETS,
  type IaasTierKey,
} from "@/config/cloudwise";
import { formatInr } from "@/lib/format";
import type { SavedScenarioRecord, WorkloadInput } from "@/lib/types";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  GitCompareArrows,
  HardDrive,
  Network,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";

interface WorkloadFormProps {
  value: WorkloadInput;
  onSubmit: (next: WorkloadInput) => Promise<void> | void;
  isSubmitting?: boolean;
  serverError?: string | null;
  customScenarios?: SavedScenarioRecord[];
  dbConfigured?: boolean;
  onCustomScenarioCreated?: (scenario: SavedScenarioRecord) => void;
  onCustomScenarioDeleted?: (id: string) => void;
  onSelectCustomScenario?: (scenario: SavedScenarioRecord) => void;
}

const CURVE_PATTERNS = [
  {
    id: "daytime",
    label: "Daytime Campus",
    subtitle: "Steady daytime classes, quiet nights",
    curve: [
      15, 10, 8, 8, 12, 25, 60, 110, 180, 220, 240, 230, 190, 210, 235, 210,
      165, 120, 95, 75, 55, 40, 25, 18,
    ],
  },
  {
    id: "examBurst",
    label: "Dual Exam Peak",
    subtitle: "Sharp 10 AM & 4 PM login spikes",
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
    subtitle: "Heavy overnight data processing",
    curve: [
      260, 310, 340, 320, 240, 130, 60, 45, 40, 45, 50, 55, 55, 50, 45, 40, 45,
      50, 65, 85, 120, 175, 220, 250,
    ],
  },
];

function curvesMatch(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, idx) => v === b[idx]);
}

export function WorkloadForm({
  value,
  onSubmit,
  isSubmitting = false,
  serverError = null,
  customScenarios = [],
  dbConfigured = false,
  onCustomScenarioCreated,
  onCustomScenarioDeleted,
  onSelectCustomScenario,
}: WorkloadFormProps) {
  const { showToast } = useToast();
  const [draft, setDraft] = useState<WorkloadInput>(value);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showExactHours, setShowExactHours] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCustomId, setSelectedCustomId] = useState<string | null>(null);
  const [copiedCustomUrl, setCopiedCustomUrl] = useState(false);
  const [deletingCustomId, setDeletingCustomId] = useState<string | null>(null);

  const tierEntries = Object.values(ABES_CLOUD_RATE_CARD.iaasTiers);

  const activeCustomScenario =
    customScenarios.find((s) => s.id === selectedCustomId) ?? null;

  const trafficChartData = draft.trafficCurve.map((rps, hour) => ({
    hourLabel: `${String(hour).padStart(2, "0")}:00`,
    rps,
  }));

  function applyPreset(presetInput: WorkloadInput) {
    setSelectedCustomId(null);
    setDraft(presetInput);
    setValidationError(null);
    void onSubmit(presetInput);
  }

  function applyCustomScenario(scenario: SavedScenarioRecord) {
    setSelectedCustomId(scenario.id);
    setDraft({
      ...scenario.workload,
      trafficCurve: [...scenario.workload.trafficCurve],
    });
    setValidationError(null);
    if (onSelectCustomScenario) {
      onSelectCustomScenario(scenario);
    } else {
      void onSubmit(scenario.workload);
    }
  }

  async function handleCopyCustomLink(id: string) {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/scenario/${id}`
        : `/scenario/${id}`;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedCustomUrl(true);
    showToast("Shareable scenario link copied.", "success");
    setTimeout(() => setCopiedCustomUrl(false), 2000);
  }

  async function handleDeleteCustom(id: string) {
    setDeletingCustomId(id);
    try {
      const res = await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error ?? "Failed to delete custom scenario.", "error");
        return;
      }
      if (selectedCustomId === id) {
        setSelectedCustomId(null);
      }
      onCustomScenarioDeleted?.(id);
      showToast("Custom scenario deleted from Neon PostgreSQL.", "info");
    } catch {
      showToast("Network error while deleting scenario.", "error");
    } finally {
      setDeletingCustomId(null);
    }
  }

  function applyCurvePattern(curve: number[]) {
    setDraft((prev) => ({ ...prev, trafficCurve: [...curve] }));
    setValidationError(null);
  }

  function scaleCurve(factor: number) {
    setDraft((prev) => ({
      ...prev,
      trafficCurve: prev.trafficCurve.map((v) =>
        Math.max(0, Math.min(100000, Math.round(v * factor)))
      ),
    }));
  }

  function updateHourTraffic(hourIndex: number, raw: string) {
    const parsed = raw === "" ? 0 : Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setDraft((prev) => {
      const nextCurve = [...prev.trafficCurve];
      nextCurve[hourIndex] = Math.min(100000, Math.round(parsed));
      return { ...prev, trafficCurve: nextCurve };
    });
    setValidationError(null);
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!Number.isInteger(draft.users) || draft.users < 1) {
      setValidationError("Number of users must be a whole number of at least 1.");
      return;
    }
    if (draft.storageGb < 0 || !Number.isFinite(draft.storageGb)) {
      setValidationError("Storage GB must be 0 or greater.");
      return;
    }
    if (draft.dataTransferGb < 0 || !Number.isFinite(draft.dataTransferGb)) {
      setValidationError("Data transfer GB must be 0 or greater.");
      return;
    }
    if (draft.trafficCurve.length !== 24) {
      setValidationError("Traffic curve must have exactly 24 hourly values.");
      return;
    }
    setValidationError(null);
    void onSubmit(draft);
  }

  return (
    <section
      aria-labelledby="workload-form-heading"
      className="cw-white-card rounded-3xl p-6 sm:p-8"
    >
      {/* Header + Quick Presets */}
      <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="workload-form-heading"
            className="text-xl font-semibold text-[#171717] sm:text-2xl"
          >
            Configure Your Workload
          </h3>
          <p className="mt-1 text-sm text-[#52525B] sm:text-base">
            Follow the four steps below or pick an example scenario to model
            costs instantly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => applyPreset(WORKLOAD_PRESETS[0].input)}
          className="cw-btn-light inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Default
        </button>
      </div>

      {/* Workload Scenario Presets — Official Demo vs My Custom Scenarios */}
      <div className="mt-6 space-y-5">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#71717A]">
                LOAD A SAMPLE WORKLOAD
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#52525B]">
                <Sparkles className="h-3 w-3 text-[#8B5CF6]" />
                Official Demo Scenarios
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {WORKLOAD_PRESETS.map((preset) => {
              const active =
                selectedCustomId === null &&
                preset.input.users === draft.users &&
                preset.input.storageGb === draft.storageGb &&
                preset.input.dataTransferGb === draft.dataTransferGb &&
                preset.input.osControlRequired === draft.osControlRequired &&
                preset.input.dataMustRemainOnCampus ===
                  draft.dataMustRemainOnCampus;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.input)}
                  title={preset.description}
                  className={
                    active
                      ? "rounded-xl border border-[#8B5CF6] bg-[#F4F0FF] px-4 py-2 text-sm font-semibold text-[#171717] transition"
                      : "cw-btn-light rounded-xl px-4 py-2 text-sm font-medium"
                  }
                >
                  {preset.name}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B5CF6] bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#7C3AED] hover:shadow-[0_10px_22px_-8px_rgba(139,92,246,0.55)] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Create Custom Scenario
            </button>
          </div>
        </div>

        {/* My Custom Scenarios Group (Neon PostgreSQL) */}
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="h-3.5 w-3.5 text-[#8B5CF6]" />
              <span className="text-xs font-semibold uppercase tracking-wide text-[#171717]">
                My Custom Scenarios
              </span>
              <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#059669]">
                Saved in Neon · {customScenarios.length}
              </span>
            </div>
            {customScenarios.length > 0 && (
              <Link
                href="/scenarios"
                className="text-xs font-semibold text-[#8B5CF6] hover:underline"
              >
                Manage All →
              </Link>
            )}
          </div>

          {customScenarios.length === 0 ? (
            <p className="text-xs text-[#71717A]">
              No custom scenarios saved yet. Click{" "}
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="font-semibold text-[#8B5CF6] hover:underline"
              >
                + Create Custom Scenario
              </button>{" "}
              to build and save one to Neon PostgreSQL.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {customScenarios.map((sc) => {
                  const isSelected = selectedCustomId === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => applyCustomScenario(sc)}
                      title={
                        sc.description ??
                        `${sc.workload.users} users · ${formatInr(
                          sc.estimation.recommendation.estimatedMonthlyCost
                        )}/mo`
                      }
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-all ${
                        isSelected
                          ? "border-[#8B5CF6] bg-[#F4F0FF] font-semibold text-[#171717] shadow-[0_0_0_1px_#8B5CF6]"
                          : "border-[#E5E5E5] bg-white font-medium text-[#171717] hover:border-[#8B5CF6]/60"
                      }`}
                    >
                      <span>{sc.name}</span>
                      <span className="rounded-md bg-[#F4F0FF] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#7C3AED]">
                        {sc.estimation.recommendation.recommendedServiceModel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeCustomScenario && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5E5] pt-3 text-xs">
                  <span className="text-[#52525B]">
                    Loaded{" "}
                    <strong className="text-[#171717]">
                      {activeCustomScenario.name}
                    </strong>{" "}
                    — edit values below and click{" "}
                    <strong className="text-[#171717]">Analyse Workload</strong>{" "}
                    to iterate.
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/scenarios/${activeCustomScenario.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 font-semibold text-[#171717] hover:border-[#8B5CF6]"
                    >
                      View
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyCustomLink(activeCustomScenario.id)
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 font-semibold text-[#171717] hover:border-[#8B5CF6]"
                    >
                      {copiedCustomUrl ? (
                        <>
                          <Check className="h-3 w-3 text-[#16A34A]" />
                          Copied URL
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Share URL
                        </>
                      )}
                    </button>
                    <Link
                      href={`/compare?a=${activeCustomScenario.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 font-semibold text-[#171717] hover:border-[#8B5CF6]"
                    >
                      <GitCompareArrows className="h-3 w-3 text-[#8B5CF6]" />
                      Compare
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteCustom(activeCustomScenario.id)
                      }
                      disabled={deletingCustomId === activeCustomScenario.id}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-2.5 py-1 font-semibold text-[#E11D48] hover:bg-[#FFE4E6] disabled:opacity-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleFormSubmit} className="mt-8 space-y-8" noValidate>
        {/* STEP 1 — WORKLOAD SIZE */}
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
              1
            </span>
            <div>
              <h4 className="text-lg font-semibold text-[#171717]">
                Workload Size
              </h4>
              <p className="text-sm text-[#52525B]">
                Estimate how many people use the system and how much data it
                stores or transfers monthly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <label
                htmlFor="workload-users"
                className="flex items-center gap-2 text-sm font-semibold text-[#171717]"
              >
                <Users className="h-4 w-4 text-[#8B5CF6]" />
                Number of Users <span className="text-[#E11D48]">*</span>
              </label>
              <input
                id="workload-users"
                name="users"
                type="number"
                min={1}
                max={1000000}
                step={1}
                required
                inputMode="numeric"
                value={draft.users}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    users: Math.max(0, Math.round(Number(e.target.value) || 0)),
                  }))
                }
                className="cw-input-light mt-2.5 w-full rounded-xl px-3.5 py-2.5 text-base font-semibold tabular-nums"
              />
              <p className="mt-2 text-xs text-[#71717A]">
                Used for SaaS per-seat pricing (₹150/user/mo).
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <label
                htmlFor="workload-storage"
                className="flex items-center gap-2 text-sm font-semibold text-[#171717]"
              >
                <HardDrive className="h-4 w-4 text-[#8B5CF6]" />
                Storage Requirement (GB){" "}
                <span className="text-[#E11D48]">*</span>
              </label>
              <input
                id="workload-storage"
                name="storageGb"
                type="number"
                min={0}
                max={1000000}
                step={1}
                required
                inputMode="numeric"
                value={draft.storageGb}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    storageGb: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="cw-input-light mt-2.5 w-full rounded-xl px-3.5 py-2.5 text-base font-semibold tabular-nums"
              />
              <p className="mt-2 text-xs text-[#71717A]">
                Databases, media, and backups (₹
                {ABES_CLOUD_RATE_CARD.storage.monthlyPerGbRate}/GB/mo).
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <label
                htmlFor="workload-transfer"
                className="flex items-center gap-2 text-sm font-semibold text-[#171717]"
              >
                <Network className="h-4 w-4 text-[#8B5CF6]" />
                Data Transfer (GB) <span className="text-[#E11D48]">*</span>
              </label>
              <input
                id="workload-transfer"
                name="dataTransferGb"
                type="number"
                min={0}
                max={1000000}
                step={1}
                required
                inputMode="numeric"
                value={draft.dataTransferGb}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    dataTransferGb: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="cw-input-light mt-2.5 w-full rounded-xl px-3.5 py-2.5 text-base font-semibold tabular-nums"
              />
              <p className="mt-2 text-xs text-[#71717A]">
                Monthly outbound bandwidth (₹
                {ABES_CLOUD_RATE_CARD.dataTransfer.perGbRate}/GB).
              </p>
            </div>
          </div>
        </div>

        {/* STEP 2 & STEP 3 — INFRASTRUCTURE + COMPLIANCE */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* STEP 2 — INFRASTRUCTURE */}
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                2
              </span>
              <div>
                <h4 className="text-lg font-semibold text-[#171717]">
                  Infrastructure &amp; Control
                </h4>
                <p className="text-sm text-[#52525B]">
                  Choose your virtual machine tier and whether you need root OS
                  access.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {tierEntries.map((t) => {
                const selected = (draft.iaasTier ?? "small") === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        iaasTier: t.id as IaasTierKey,
                      }))
                    }
                    className={`rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-2 border-[#8B5CF6] bg-white shadow-sm"
                        : "border-[#E5E5E5] bg-white hover:border-[#CCCCCC]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#171717]">
                        {t.name}
                      </span>
                      <Cpu
                        className="h-4 w-4"
                        style={{ color: selected ? "#8B5CF6" : "#A1A1AA" }}
                      />
                    </div>
                    <p className="mt-2 font-mono text-lg font-bold text-[#171717]">
                      ₹{t.hourlyRate}/hr
                    </p>
                    <p className="mt-0.5 text-xs text-[#71717A]">
                      {t.capacityRps} req/s capacity
                    </p>
                  </button>
                );
              })}
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-3.5 rounded-xl border border-[#E5E5E5] bg-white p-4 transition hover:border-[#CCCCCC]">
              <input
                type="checkbox"
                name="osControlRequired"
                checked={draft.osControlRequired}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    osControlRequired: e.target.checked,
                  }))
                }
                className="mt-1 h-4 w-4 rounded accent-[#8B5CF6]"
              />
              <div>
                <span className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                  <ShieldCheck className="h-4 w-4 text-[#8B5CF6]" />
                  OS-level control required
                </span>
                <span className="mt-1 block text-sm text-[#52525B]">
                  Turn this on only if your application needs root Linux access,
                  custom kernel settings, or background system services.
                </span>
              </div>
            </label>
          </div>

          {/* STEP 3 — COMPLIANCE */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6 lg:col-span-5">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                  3
                </span>
                <div>
                  <h4 className="text-lg font-semibold text-[#171717]">
                    Compliance &amp; Residency
                  </h4>
                  <p className="text-sm text-[#52525B]">
                    Specify where sensitive records are legally allowed to live.
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3.5 rounded-xl border border-[#E5E5E5] bg-white p-4 transition hover:border-[#CCCCCC]">
                <input
                  type="checkbox"
                  name="dataMustRemainOnCampus"
                  checked={draft.dataMustRemainOnCampus}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      dataMustRemainOnCampus: e.target.checked,
                    }))
                  }
                  className="mt-1 h-4 w-4 rounded accent-[#8B5CF6]"
                />
                <div>
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                    <Database className="h-4 w-4 text-[#8B5CF6]" />
                    Data must remain on campus
                  </span>
                  <span className="mt-1 block text-sm text-[#52525B]">
                    Keep institutional or student records inside campus-owned
                    servers (guides CloudWise toward Private or Hybrid cloud).
                  </span>
                </div>
              </label>
            </div>

            <div className="mt-4 rounded-xl border border-[#E5E5E5] bg-white p-4 text-sm text-[#52525B]">
              <span className="font-semibold text-[#171717]">Tip:</span> Most
              public web startups keep both boxes unchecked so PaaS or SaaS
              options remain available.
            </div>
          </div>
        </div>

        {/* STEP 4 — TRAFFIC PATTERN */}
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                4
              </span>
              <div>
                <h4 className="text-lg font-semibold text-[#171717]">
                  24-Hour Traffic Pattern
                </h4>
                <p className="text-sm text-[#52525B]">
                  Pick a daily traffic shape below. Peak:{" "}
                  <strong className="font-mono text-[#171717]">
                    {Math.max(...draft.trafficCurve)} req/s
                  </strong>{" "}
                  · Average:{" "}
                  <strong className="font-mono text-[#171717]">
                    {Math.round(
                      draft.trafficCurve.reduce((a, b) => a + b, 0) / 24
                    )}{" "}
                    req/s
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => scaleCurve(0.75)}
                className="cw-btn-light rounded-lg px-3 py-1.5 font-mono text-xs font-semibold"
                title="Reduce traffic by 25%"
              >
                0.75× Scale
              </button>
              <button
                type="button"
                onClick={() => scaleCurve(1.5)}
                className="cw-btn-light rounded-lg px-3 py-1.5 font-mono text-xs font-semibold"
                title="Increase traffic by 50%"
              >
                1.5× Scale
              </button>
            </div>
          </div>

          {/* 4 Preset Cards */}
          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CURVE_PATTERNS.map((pattern) => {
              const selected = curvesMatch(draft.trafficCurve, pattern.curve);
              return (
                <button
                  key={pattern.id}
                  type="button"
                  onClick={() => applyCurvePattern(pattern.curve)}
                  className={`rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-2 border-[#8B5CF6] bg-white shadow-sm"
                      : "border-[#E5E5E5] bg-white hover:border-[#CCCCCC]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#171717]">
                      {pattern.label}
                    </span>
                    {selected && (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#71717A]">
                    {pattern.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Smooth Curved Recharts AreaChart */}
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
            <ChartWrapper heightClass="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trafficChartData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="cwTrafficPreview" x1="0" y1="0" x2="0" y2="1">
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
                    formatter={(val) => [`${val} req/s`, "Traffic"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="rps"
                    stroke="#8B5CF6"
                    strokeWidth={2.5}
                    fill="url(#cwTrafficPreview)"
                    animationDuration={800}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartWrapper>

            {/* Progressive disclosure for editing individual 24 hours */}
            <div className="mt-4 border-t border-[#EFEFEF] pt-3">
              <button
                type="button"
                onClick={() => setShowExactHours((v) => !v)}
                aria-expanded={showExactHours}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:text-[#8B5CF6]"
              >
                {showExactHours ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    Hide Hourly Traffic Editor
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    Fine-Tune Individual Hours (00:00 – 23:00)
                  </>
                )}
              </button>

              {showExactHours && (
                <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
                  {draft.trafficCurve.map((val, h) => (
                    <div key={h} className="flex flex-col">
                      <label
                        htmlFor={`hour-rps-${h}`}
                        className="mb-1 font-mono text-xs text-[#52525B]"
                      >
                        {String(h).padStart(2, "0")}:00
                      </label>
                      <input
                        id={`hour-rps-${h}`}
                        type="number"
                        min={0}
                        max={100000}
                        inputMode="numeric"
                        value={val}
                        onChange={(e) => updateHourTraffic(h, e.target.value)}
                        className="cw-input-light rounded-lg px-2 py-1.5 font-mono text-sm tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {(validationError || serverError) && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-[#E11D48] bg-rose-50 px-4 py-3 text-sm font-medium text-[#E11D48]"
          >
            {validationError ?? serverError}
          </div>
        )}

        <div className="flex flex-col items-start justify-between gap-4 pt-1 sm:flex-row sm:items-center">
          <p className="text-sm text-[#71717A]">
            All cost, scaling, and SLA calculations run via{" "}
            <code className="rounded-md bg-[#F7F7F7] px-2 py-0.5 font-mono text-xs text-[#171717]">
              POST /api/estimate
            </code>
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="cw-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-base font-semibold disabled:opacity-60 sm:w-auto"
          >
            <Play className="h-4 w-4" />
            {isSubmitting ? "Analysing Workload..." : "Analyse Workload"}
          </button>
        </div>
      </form>

      {showCreateModal && (
        <CustomScenarioModal
          initialWorkload={draft}
          dbConfigured={dbConfigured}
          onClose={() => setShowCreateModal(false)}
          onAnalyzeWorkload={async (nextWorkload) => {
            setSelectedCustomId(null);
            setDraft({
              ...nextWorkload,
              trafficCurve: [...nextWorkload.trafficCurve],
            });
            setValidationError(null);
            await onSubmit(nextWorkload);
          }}
          onScenarioSaved={(saved) => {
            setSelectedCustomId(saved.id);
            setDraft({
              ...saved.workload,
              trafficCurve: [...saved.workload.trafficCurve],
            });
            setValidationError(null);
            onCustomScenarioCreated?.(saved);
          }}
        />
      )}
    </section>
  );
}

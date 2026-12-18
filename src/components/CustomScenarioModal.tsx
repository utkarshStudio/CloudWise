"use client";

import { useEffect, useState } from "react";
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
import { useToast } from "./ToastProvider";
import { ABES_CLOUD_RATE_CARD, type IaasTierKey } from "@/config/cloudwise";
import type { SavedScenarioRecord, WorkloadInput } from "@/lib/types";
import { saveScenarioSchema, workloadInputSchema } from "@/lib/validation";
import {
  AlertTriangle,
  Cpu,
  Database,
  HardDrive,
  Loader2,
  Lock,
  Network,
  Play,
  Sparkles,
  Users,
  X,
} from "lucide-react";

const CURVE_PATTERNS = [
  {
    id: "daytime",
    label: "Daytime Campus",
    curve: [
      15, 10, 8, 8, 12, 25, 60, 110, 180, 220, 240, 230, 190, 210, 235, 210,
      165, 120, 95, 75, 55, 40, 25, 18,
    ],
  },
  {
    id: "examBurst",
    label: "Dual Exam Peak",
    curve: [
      20, 15, 12, 12, 15, 30, 85, 140, 220, 480, 520, 310, 190, 160, 210, 460,
      390, 210, 130, 90, 65, 45, 30, 22,
    ],
  },
  {
    id: "steady",
    label: "Flat Steady",
    curve: new Array(24).fill(120),
  },
  {
    id: "nightBatch",
    label: "Night Batch ETL",
    curve: [
      260, 310, 340, 320, 240, 130, 60, 45, 40, 45, 50, 55, 55, 50, 45, 40, 45,
      50, 65, 85, 120, 175, 220, 250,
    ],
  },
];

interface CustomScenarioModalProps {
  initialWorkload: WorkloadInput;
  dbConfigured: boolean;
  onClose: () => void;
  onAnalyzeWorkload: (workload: WorkloadInput) => Promise<void> | void;
  onScenarioSaved: (scenario: SavedScenarioRecord) => void;
}

export function CustomScenarioModal({
  initialWorkload,
  dbConfigured,
  onClose,
  onAnalyzeWorkload,
  onScenarioSaved,
}: CustomScenarioModalProps) {
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [draft, setDraft] = useState<WorkloadInput>(() => ({
    ...initialWorkload,
    trafficCurve: [...initialWorkload.trafficCurve],
  }));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [analysing, setAnalysing] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !saving && !analysing) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving, analysing]);

  const tierEntries = Object.values(ABES_CLOUD_RATE_CARD.iaasTiers);
  const peakRps = Math.max(...draft.trafficCurve);
  const avgRps = Math.round(
    draft.trafficCurve.reduce((acc, v) => acc + v, 0) / 24
  );

  const chartData = draft.trafficCurve.map((rps, hour) => ({
    hourLabel: `${String(hour).padStart(2, "0")}:00`,
    rps,
  }));

  function updateHourTraffic(hourIndex: number, raw: string) {
    const parsed = raw === "" ? 0 : Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setDraft((prev) => {
      const nextCurve = [...prev.trafficCurve];
      nextCurve[hourIndex] = Math.min(100000, Math.round(parsed));
      return { ...prev, trafficCurve: nextCurve };
    });
    setError(null);
  }

  async function handleAnalyseOnly() {
    setError(null);
    const parsed = workloadInputSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid workload inputs.");
      return;
    }

    setAnalysing(true);
    try {
      await onAnalyzeWorkload(parsed.data);
      onClose();
    } finally {
      setAnalysing(false);
    }
  }

  async function handleSaveCustomScenario() {
    setError(null);
    const parsed = saveScenarioSchema.safeParse({
      name: name.trim(),
      description: description.trim() || null,
      workload: draft,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          "Please enter a valid scenario name and workload configuration."
      );
      return;
    }

    if (!dbConfigured) {
      const msg =
        "Neon PostgreSQL (DATABASE_URL) is not configured. Use Analyse Workload or configure DATABASE_URL first.";
      setError(msg);
      showToast(msg, "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error ?? "Failed to save custom scenario to Neon.";
        setError(msg);
        showToast(msg, "error");
        return;
      }

      const saved = data.scenario as SavedScenarioRecord;
      onScenarioSaved(saved);
      showToast(
        `Saved "${saved.name}" to Neon PostgreSQL (Share: /scenario/${saved.id}).`,
        "success"
      );
      onClose();
    } catch {
      const msg = "Network error while saving custom scenario.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-scenario-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving && !analysing) {
          onClose();
        }
      }}
    >
      <div className="cw-enter flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#292929] bg-[#FFFFFF] text-[#171717] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#292929] bg-[#080808] px-6 py-5 text-white sm:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
              <Sparkles className="h-3 w-3 text-[#8B5CF6]" />
              Custom Workload Builder
            </span>
            <h3
              id="custom-scenario-modal-title"
              className="mt-2 text-xl font-bold tracking-[-0.02em] text-white sm:text-2xl"
            >
              Create Custom Scenario
            </h3>
            <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
              Define your exact workload, save it permanently to Neon
              PostgreSQL, or analyse immediately with ABES Cloud pricing.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving || analysing}
            aria-label="Close modal"
            className="rounded-xl border border-[#292929] bg-[#161616] p-2 text-[#A1A1AA] transition-colors hover:border-[#8B5CF6] hover:text-white disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 sm:px-8">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-sm font-medium text-[#E11D48]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Scenario Name & Short Description */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="custom-modal-name"
                className="block text-sm font-semibold text-[#171717]"
              >
                Custom Scenario Name <span className="text-[#E11D48]">*</span>
              </label>
              <input
                id="custom-modal-name"
                type="text"
                maxLength={100}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="e.g., Campus Placement Portal"
                className="cw-input-light mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="custom-modal-description"
                className="block text-sm font-semibold text-[#171717]"
              >
                Short Description
              </label>
              <input
                id="custom-modal-description"
                type="text"
                maxLength={300}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional note on peak concurrency or SLA goals"
                className="cw-input-light mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
          </div>

          {/* Core Numerical Parameters */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-4">
              <label
                htmlFor="custom-modal-users"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#171717]"
              >
                <Users className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Number of Users
              </label>
              <input
                id="custom-modal-users"
                type="number"
                min={1}
                max={1000000}
                value={draft.users}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    users: Math.max(0, Math.round(Number(e.target.value) || 0)),
                  }))
                }
                className="cw-input-light mt-2 w-full rounded-xl bg-white px-3 py-2 font-mono text-sm font-bold tabular-nums"
              />
            </div>

            <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-4">
              <label
                htmlFor="custom-modal-storage"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#171717]"
              >
                <HardDrive className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Storage Requirement (GB)
              </label>
              <input
                id="custom-modal-storage"
                type="number"
                min={0}
                max={1000000}
                value={draft.storageGb}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    storageGb: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="cw-input-light mt-2 w-full rounded-xl bg-white px-3 py-2 font-mono text-sm font-bold tabular-nums"
              />
            </div>

            <div className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-4">
              <label
                htmlFor="custom-modal-transfer"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#171717]"
              >
                <Network className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Data Transfer (GB)
              </label>
              <input
                id="custom-modal-transfer"
                type="number"
                min={0}
                max={1000000}
                value={draft.dataTransferGb}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    dataTransferGb: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="cw-input-light mt-2 w-full rounded-xl bg-white px-3 py-2 font-mono text-sm font-bold tabular-nums"
              />
            </div>
          </div>

          {/* IaaS Tier & Governance */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                IaaS Instance Tier
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {tierEntries.map((t) => {
                  const active = (draft.iaasTier ?? "small") === t.id;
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
                      className={`rounded-xl border p-3 text-left transition-all ${
                        active
                          ? "border-[#8B5CF6] bg-[#F4F0FF] shadow-[0_0_0_1px_#8B5CF6]"
                          : "border-[#E5E5E5] bg-[#F7F7F7] hover:border-[#171717]"
                      }`}
                    >
                      <p className="text-xs font-bold text-[#171717]">
                        {t.name.replace("IaaS ", "")}
                      </p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#8B5CF6]">
                        ₹{t.hourlyRate}/hr · {t.capacityRps} rps
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Control &amp; Compliance
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      osControlRequired: !prev.osControlRequired,
                    }))
                  }
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                    draft.osControlRequired
                      ? "border-[#8B5CF6] bg-[#F4F0FF]"
                      : "border-[#E5E5E5] bg-[#F7F7F7]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[#8B5CF6]" />
                    <span className="text-xs font-semibold text-[#171717]">
                      OS Control
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      draft.osControlRequired
                        ? "bg-[#8B5CF6] text-white"
                        : "bg-[#E5E5E5] text-[#52525B]"
                    }`}
                  >
                    {draft.osControlRequired ? "YES" : "NO"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      dataMustRemainOnCampus: !prev.dataMustRemainOnCampus,
                    }))
                  }
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                    draft.dataMustRemainOnCampus
                      ? "border-[#8B5CF6] bg-[#F4F0FF]"
                      : "border-[#E5E5E5] bg-[#F7F7F7]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#8B5CF6]" />
                    <span className="text-xs font-semibold text-[#171717]">
                      On-Campus
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      draft.dataMustRemainOnCampus
                        ? "bg-[#8B5CF6] text-white"
                        : "bg-[#E5E5E5] text-[#52525B]"
                    }`}
                  >
                    {draft.dataMustRemainOnCampus ? "YES" : "NO"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Custom 24-Hour Traffic Curve */}
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h4 className="text-sm font-bold text-[#171717]">
                  Custom 24-Hour Traffic Curve (24 values, req/s)
                </h4>
                <p className="text-xs text-[#52525B]">
                  Peak:{" "}
                  <strong className="font-mono text-[#171717]">
                    {peakRps} req/s
                  </strong>{" "}
                  · Avg:{" "}
                  <strong className="font-mono text-[#171717]">
                    {avgRps} req/s
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CURVE_PATTERNS.map((pat) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        trafficCurve: [...pat.curve],
                      }))
                    }
                    className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-xs font-medium text-[#171717] transition-colors hover:border-[#8B5CF6]"
                  >
                    {pat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-[#E5E5E5] bg-white p-3">
              <ChartWrapper heightClass="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 6, right: 8, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="modalTrafficGrad"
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
                      tick={{ fontSize: 10, fill: "#71717A" }}
                      tickLine={false}
                      interval={3}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#71717A" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E5E5E5",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="rps"
                      name="Requests/sec"
                      stroke="#8B5CF6"
                      strokeWidth={2}
                      fill="url(#modalTrafficGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartWrapper>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
              {draft.trafficCurve.map((val, hourIdx) => (
                <label
                  key={hourIdx}
                  className="rounded-lg border border-[#E5E5E5] bg-white p-1.5 text-center focus-within:border-[#8B5CF6]"
                >
                  <span className="block font-mono text-[10px] font-semibold text-[#71717A]">
                    {String(hourIdx).padStart(2, "0")}h
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={val}
                    onChange={(e) => updateHourTraffic(hourIdx, e.target.value)}
                    className="mt-0.5 w-full bg-transparent text-center font-mono text-xs font-bold text-[#171717] outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer — Three Required Actions */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5E5E5] bg-[#F7F7F7] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <button
            type="button"
            onClick={onClose}
            disabled={saving || analysing}
            className="cw-btn-light inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            Cancel
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleAnalyseOnly}
              disabled={saving || analysing}
              className="cw-btn-dark inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {analysing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analysing...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Analyse Workload
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSaveCustomScenario}
              disabled={saving || analysing}
              className="cw-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving to Neon...
                </>
              ) : (
                <>
                  <Database className="h-4 w-4" />
                  Save Custom Scenario
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

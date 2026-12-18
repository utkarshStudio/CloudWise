"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TiltCard } from "./TiltCard";
import { useToast } from "./ToastProvider";
import type { EvaluatedDemoScenario } from "@/config/demoScenarios";
import { formatInr, formatNumber } from "@/lib/format";
import type { SavedScenarioRecord, ServiceModel } from "@/lib/types";
import {
  ArrowRight,
  Check,
  Copy,
  Database,
  ExternalLink,
  GitCompareArrows,
  Layers,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";

interface ScenariosClientProps {
  initialScenarios: SavedScenarioRecord[];
  demoScenarios: EvaluatedDemoScenario[];
  initialTab?: "my" | "demo";
  dbConfigured: boolean;
  dbError: string | null;
}

type SortOption = "newest" | "costAsc" | "costDesc" | "usersDesc";

export function ScenariosClient({
  initialScenarios,
  demoScenarios,
  initialTab = "my",
  dbConfigured,
  dbError,
}: ScenariosClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"my" | "demo">(initialTab);
  const [scenarios, setScenarios] =
    useState<SavedScenarioRecord[]>(initialScenarios);
  const [searchQuery, setSearchQuery] = useState("");
  const [modelFilter, setModelFilter] = useState<"ALL" | ServiceModel>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredMyScenarios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = scenarios.filter((s) => {
      if (
        modelFilter !== "ALL" &&
        s.estimation.recommendation.recommendedServiceModel !== modelFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.description ?? ""} ${
          s.estimation.recommendation.recommendedServiceModel
        } ${s.estimation.recommendation.recommendedDeploymentModel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "costAsc") {
      return [...list].sort(
        (a, b) =>
          a.estimation.recommendation.estimatedMonthlyCost -
          b.estimation.recommendation.estimatedMonthlyCost
      );
    }
    if (sortBy === "costDesc") {
      return [...list].sort(
        (a, b) =>
          b.estimation.recommendation.estimatedMonthlyCost -
          a.estimation.recommendation.estimatedMonthlyCost
      );
    }
    if (sortBy === "usersDesc") {
      return [...list].sort((a, b) => b.workload.users - a.workload.users);
    }
    return list;
  }, [scenarios, searchQuery, modelFilter, sortBy]);

  const filteredDemoScenarios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = demoScenarios.filter((s) => {
      if (
        modelFilter !== "ALL" &&
        s.estimation.recommendation.recommendedServiceModel !== modelFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.category} ${s.description} ${
          s.estimation.recommendation.recommendedServiceModel
        } ${s.estimation.recommendation.recommendedDeploymentModel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "costAsc") {
      return [...list].sort(
        (a, b) =>
          a.estimation.recommendation.estimatedMonthlyCost -
          b.estimation.recommendation.estimatedMonthlyCost
      );
    }
    if (sortBy === "costDesc") {
      return [...list].sort(
        (a, b) =>
          b.estimation.recommendation.estimatedMonthlyCost -
          a.estimation.recommendation.estimatedMonthlyCost
      );
    }
    if (sortBy === "usersDesc") {
      return [...list].sort((a, b) => b.workload.users - a.workload.users);
    }
    return list;
  }, [demoScenarios, searchQuery, modelFilter, sortBy]);

  const maxMyCost = Math.max(
    1,
    ...scenarios.map((s) => s.estimation.recommendation.estimatedMonthlyCost)
  );
  const maxDemoCost = Math.max(
    1,
    ...demoScenarios.map((s) => s.estimation.recommendation.estimatedMonthlyCost)
  );

  function exploreDemos() {
    setActiveTab("demo");
    const el = document.getElementById("scenarios-workspace");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  async function copyLink(id: string) {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/scenario/${id}`
        : `/scenario/${id}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    showToast("Shareable scenario URL copied.", "success");
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setActionError(null);
    try {
      const res = await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        const msg = data.error ?? "Failed to delete scenario.";
        setActionError(msg);
        showToast(msg, "error");
        return;
      }
      setScenarios((prev) => prev.filter((s) => s.id !== id));
      setSelectedIds((prev) => prev.filter((sid) => sid !== id));
      showToast("Scenario deleted from Neon PostgreSQL.", "info");
      router.refresh();
    } catch {
      setActionError("Network error while deleting scenario.");
      showToast("Network error while deleting scenario.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      {/* Full-Width Premium Black Introductory Section */}
      <section className="flex min-h-[58svh] items-center border-b border-[#292929] bg-[#080808] py-16 text-white sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="cw-enter inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#C4B5FD]">
              <Layers className="h-3.5 w-3.5 text-[#8B5CF6]" />
              CloudWise Scenario Studio
            </span>

            <h1 className="cw-enter-delay-1 mt-6 text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-white sm:text-6xl">
              Your Cloud.{" "}
              <span className="text-[#8B5CF6]">Your Decisions.</span>
            </h1>

            <p className="cw-enter-delay-2 mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Build and persist your own workload scenarios in Neon PostgreSQL
              with shareable links and side-by-side comparisons—or explore{" "}
              {demoScenarios.length} interactive ABES Cloud demo blueprints
              without cluttering your database.
            </p>

            <div className="cw-enter-delay-2 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/scenarios/new"
                className="cw-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold sm:text-base"
              >
                <Plus className="h-4 w-4" />
                Create New Scenario
              </Link>

              <button
                type="button"
                onClick={exploreDemos}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#292929] bg-[#111111] px-7 py-3.5 text-sm font-semibold text-white transition-all hover:border-[#8B5CF6] hover:bg-[#161616] sm:text-base"
              >
                <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
                Explore Demo Scenarios
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <section
        id="scenarios-workspace"
        className="bg-[#F7F7F7] py-10 text-[#171717] sm:py-14"
      >
        <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
          {/* Separated Tab Switcher */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-5 sm:flex-row sm:items-center">
            <div
              role="tablist"
              aria-label="Scenario workspace views"
              className="inline-flex rounded-2xl border border-[#E5E5E5] bg-white p-1.5 shadow-sm"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "my"}
                onClick={() => setActiveTab("my")}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold tracking-wider uppercase transition-all sm:text-sm ${
                  activeTab === "my"
                    ? "bg-[#080808] text-white shadow-sm"
                    : "text-[#52525B] hover:text-[#171717]"
                }`}
              >
                <Database
                  className={`h-4 w-4 ${
                    activeTab === "my" ? "text-[#8B5CF6]" : "text-[#71717A]"
                  }`}
                />
                MY SCENARIOS
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-xs ${
                    activeTab === "my"
                      ? "bg-[#8B5CF6] text-white"
                      : "bg-[#F3F4F6] text-[#52525B]"
                  }`}
                >
                  {scenarios.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "demo"}
                onClick={() => setActiveTab("demo")}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold tracking-wider uppercase transition-all sm:text-sm ${
                  activeTab === "demo"
                    ? "bg-[#080808] text-white shadow-sm"
                    : "text-[#52525B] hover:text-[#171717]"
                }`}
              >
                <Sparkles
                  className={`h-4 w-4 ${
                    activeTab === "demo" ? "text-[#8B5CF6]" : "text-[#71717A]"
                  }`}
                />
                DEMO SCENARIOS
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-xs ${
                    activeTab === "demo"
                      ? "bg-[#8B5CF6] text-white"
                      : "bg-[#F3F4F6] text-[#52525B]"
                  }`}
                >
                  {demoScenarios.length}
                </span>
              </button>
            </div>

            <Link
              href="/scenarios/new"
              className="cw-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Create New Scenario
            </Link>
          </div>

          {/* Search & Filters */}
          <div className="cw-white-card flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === "my"
                    ? "Search your saved scenarios by name, service model, or deployment..."
                    : "Search 8 demo scenarios by title, category, or architecture..."
                }
                className="w-full rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] py-2.5 pr-4 pl-10 text-sm text-[#171717] outline-none transition-colors focus:border-[#8B5CF6] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-1">
                {(["ALL", "IaaS", "PaaS", "SaaS"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModelFilter(m)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                      modelFilter === m
                        ? "bg-[#8B5CF6] text-white"
                        : "text-[#52525B] hover:text-[#171717]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort scenarios"
                className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-[#171717] outline-none focus:border-[#8B5CF6]"
              >
                <option value="newest">Sort: Default</option>
                <option value="costAsc">Lowest Monthly Cost</option>
                <option value="costDesc">Highest Monthly Cost</option>
                <option value="usersDesc">Most Users</option>
              </select>
            </div>
          </div>

          {/* MY SCENARIOS TAB */}
          {activeTab === "my" && (
            <div className="space-y-6">
              {!dbConfigured && (
                <div className="cw-white-card rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 text-sm text-[#171717]">
                  <div className="flex items-start gap-3">
                    <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                    <div>
                      <h2 className="font-semibold text-[#171717]">
                        Neon PostgreSQL Not Configured Yet
                      </h2>
                      <p className="mt-1 text-sm text-[#52525B]">
                        Set <code className="font-mono">DATABASE_URL</code> in{" "}
                        <code className="font-mono">.env.local</code> or Vercel
                        environment variables to persist and compare your custom
                        scenarios.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {dbError && (
                <div className="cw-white-card rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] p-5 text-sm text-[#E11D48]">
                  Database error: {dbError}
                </div>
              )}

              {actionError && (
                <div className="rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-sm text-[#E11D48]">
                  {actionError}
                </div>
              )}

              {/* Comparison Selection Bar */}
              {scenarios.length > 0 && (
                <div className="cw-white-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#52525B]">
                    <GitCompareArrows className="h-4 w-4 text-[#8B5CF6]" />
                    <span>
                      Select any 2 saved scenarios to compare side-by-side (
                      <strong className="font-semibold text-[#171717]">
                        {selectedIds.length}/2
                      </strong>{" "}
                      selected)
                    </span>
                  </div>

                  {selectedIds.length === 2 ? (
                    <Link
                      href={`/compare?a=${selectedIds[0]}&b=${selectedIds[1]}`}
                      className="cw-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                    >
                      <GitCompareArrows className="h-4 w-4" />
                      Compare Selected Scenarios
                    </Link>
                  ) : (
                    <Link
                      href="/compare"
                      className="cw-btn-light inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                    >
                      Open Comparison Studio
                    </Link>
                  )}
                </div>
              )}

              {/* Empty State vs Saved Neon Cards */}
              {scenarios.length === 0 ? (
                <div className="cw-white-card rounded-3xl p-10 text-center sm:p-14">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F0FF] text-[#8B5CF6]">
                    <Database className="h-7 w-7" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-[#171717]">
                    No Custom Scenarios Saved Yet
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#52525B] sm:text-base">
                    Your Neon PostgreSQL workspace contains only scenarios you
                    create and save—demo examples are kept cleanly separate.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link
                      href="/scenarios/new"
                      className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                    >
                      <Plus className="h-4 w-4" />
                      Create New Scenario
                    </Link>
                    <button
                      type="button"
                      onClick={() => setActiveTab("demo")}
                      className="cw-btn-light inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                    >
                      <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
                      Explore Demo Scenarios
                    </button>
                  </div>
                </div>
              ) : filteredMyScenarios.length === 0 ? (
                <div className="cw-white-card rounded-3xl p-12 text-center">
                  <p className="text-lg font-semibold text-[#171717]">
                    No matching saved scenarios
                  </p>
                  <p className="mt-1 text-sm text-[#52525B]">
                    Clear your search text or service model filter to view all{" "}
                    {scenarios.length} saved scenarios.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setModelFilter("ALL");
                    }}
                    className="cw-btn-light mt-5 rounded-xl px-5 py-2.5 text-sm font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {filteredMyScenarios.map((scenario) => {
                    const isSelected = selectedIds.includes(scenario.id);
                    const estMonthly =
                      scenario.estimation.recommendation.estimatedMonthlyCost;
                    const barWidth = Math.max(
                      10,
                      Math.min(100, Math.round((estMonthly / maxMyCost) * 100))
                    );

                    return (
                      <TiltCard
                        key={scenario.id}
                        className="cw-white-card cw-white-card-hover flex flex-col justify-between rounded-3xl p-6"
                        style={
                          isSelected
                            ? { borderColor: "#8B5CF6", borderWidth: "1.5px" }
                            : undefined
                        }
                      >
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-lg bg-[#F4F0FF] px-2.5 py-1 text-xs font-semibold text-[#8B5CF6]">
                                {
                                  scenario.estimation.recommendation
                                    .recommendedServiceModel
                                }{" "}
                                ·{" "}
                                {
                                  scenario.estimation.recommendation
                                    .recommendedDeploymentModel
                                }
                              </span>
                              <span className="rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#059669]">
                                Saved in Neon
                              </span>
                            </div>

                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] px-2.5 py-1 text-xs font-medium text-[#171717]">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelect(scenario.id)}
                                className="h-3.5 w-3.5 accent-[#8B5CF6]"
                              />
                              Compare
                            </label>
                          </div>

                          <h3 className="mt-4 text-xl font-bold text-[#171717]">
                            {scenario.name}
                          </h3>
                          {scenario.description && (
                            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#52525B]">
                              {scenario.description}
                            </p>
                          )}

                          <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-[#F7F7F7] p-4">
                            <div>
                              <span className="text-xs text-[#71717A]">
                                Users
                              </span>
                              <p className="mt-0.5 font-mono text-base font-semibold text-[#171717] tabular-nums">
                                {formatNumber(scenario.workload.users)}
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-[#71717A]">
                                Recommended
                              </span>
                              <p className="mt-0.5 text-sm font-semibold text-[#8B5CF6]">
                                {
                                  scenario.estimation.recommendation
                                    .recommendedServiceModel
                                }
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-[#71717A]">
                                Monthly Cost
                              </span>
                              <p className="mt-0.5 font-mono text-base font-bold text-[#171717] tabular-nums">
                                {formatInr(estMonthly)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEF]">
                            <div
                              className="h-full rounded-full bg-[#8B5CF6]"
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#E5E5E5] pt-4">
                          <Link
                            href={`/scenarios/${scenario.id}`}
                            className="cw-btn-dark inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                          >
                            View Details
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>

                          <Link
                            href={`/?scenarioId=${scenario.id}#workload-workspace`}
                            className="cw-btn-light inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Load in Studio
                          </Link>

                          <button
                            type="button"
                            onClick={() => copyLink(scenario.id)}
                            className="cw-btn-light inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                          >
                            {copiedId === scenario.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Share
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(scenario.id)}
                            disabled={deletingId === scenario.id}
                            className="ml-auto inline-flex items-center gap-1 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-semibold text-[#E11D48] transition-colors hover:bg-[#FFE4E6] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {deletingId === scenario.id ? "Deleting" : "Delete"}
                          </button>
                        </div>
                      </TiltCard>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* DEMO SCENARIOS TAB */}
          {activeTab === "demo" && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F0FF] text-[#8B5CF6]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#171717]">
                      Reference Architecture Blueprints (Not Stored in Neon)
                    </h2>
                    <p className="mt-0.5 text-sm text-[#52525B]">
                      All {demoScenarios.length} demo scenarios are computed
                      live against the ABES Cloud rate card. Click{" "}
                      <strong>Analyse This Scenario</strong> to load one into
                      the interactive Dashboard and customize it.
                    </p>
                  </div>
                </div>
              </div>

              {filteredDemoScenarios.length === 0 ? (
                <div className="cw-white-card rounded-3xl p-12 text-center">
                  <p className="text-lg font-semibold text-[#171717]">
                    No matching demo scenarios
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setModelFilter("ALL");
                    }}
                    className="cw-btn-light mt-4 rounded-xl px-5 py-2.5 text-sm font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {filteredDemoScenarios.map((demo) => {
                    const estMonthly =
                      demo.estimation.recommendation.estimatedMonthlyCost;
                    const barWidth = Math.max(
                      12,
                      Math.min(
                        100,
                        Math.round((estMonthly / maxDemoCost) * 100)
                      )
                    );

                    return (
                      <TiltCard
                        key={demo.id}
                        className="cw-white-card cw-white-card-hover flex flex-col justify-between rounded-3xl p-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-lg bg-[#F4F0FF] px-2.5 py-1 text-xs font-semibold text-[#8B5CF6]">
                              {
                                demo.estimation.recommendation
                                  .recommendedServiceModel
                              }{" "}
                              ·{" "}
                              {
                                demo.estimation.recommendation
                                  .recommendedDeploymentModel
                              }
                            </span>

                            <div className="flex items-center gap-1.5">
                              <span className="rounded-lg bg-[#EEEEEE] px-2.5 py-1 text-xs font-semibold text-[#171717]">
                                {demo.category}
                              </span>
                              <span className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-xs font-semibold text-[#71717A]">
                                Demo Example
                              </span>
                            </div>
                          </div>

                          <h3 className="mt-4 text-xl font-bold text-[#171717]">
                            {demo.name}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#52525B]">
                            {demo.description}
                          </p>

                          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[#F7F7F7] p-4 sm:grid-cols-4">
                            <div>
                              <span className="text-xs text-[#71717A]">
                                Users
                              </span>
                              <p className="mt-0.5 font-mono text-sm font-bold text-[#171717] tabular-nums">
                                {formatNumber(demo.workload.users)}
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-[#71717A]">
                                Model
                              </span>
                              <p className="mt-0.5 text-sm font-bold text-[#8B5CF6]">
                                {
                                  demo.estimation.recommendation
                                    .recommendedServiceModel
                                }
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-[#71717A]">
                                Deployment
                              </span>
                              <p className="mt-0.5 text-sm font-bold text-[#171717]">
                                {
                                  demo.estimation.recommendation
                                    .recommendedDeploymentModel
                                }
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-[#71717A]">
                                Monthly Cost
                              </span>
                              <p className="mt-0.5 font-mono text-sm font-bold text-[#171717] tabular-nums">
                                {formatInr(estMonthly)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEF]">
                            <div
                              className="h-full rounded-full bg-[#8B5CF6]"
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#E5E5E5] pt-4">
                          <Link
                            href={`/scenarios/demo/${demo.id}`}
                            className="cw-btn-dark inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                          >
                            View Details
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>

                          <Link
                            href={`/?demo=${encodeURIComponent(demo.id)}#workload-workspace`}
                            className="cw-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                          >
                            Analyse This Scenario
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </TiltCard>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

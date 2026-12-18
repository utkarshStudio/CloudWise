"use client";

import Link from "next/link";
import { AutoScalingSimulator } from "@/components/AutoScalingSimulator";
import { BonusAnalyticsSection } from "@/components/BonusAnalyticsSection";
import { CostComparisonSection } from "@/components/CostComparisonSection";
import { KpiSummaryCards } from "@/components/KpiSummaryCards";
import { RecommendationPanel } from "@/components/RecommendationPanel";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { ShareScenarioActions } from "@/components/ShareScenarioActions";
import { TiltCard } from "@/components/TiltCard";
import { formatNumber } from "@/lib/format";
import type {
  EstimationResult,
  SavedScenarioRecord,
  WorkloadInput,
} from "@/lib/types";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Cpu,
  Database,
  HardDrive,
  Lock,
  Network,
  Plus,
  SearchX,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

interface ScenarioDetailViewProps {
  mode: "saved" | "demo";
  id: string;
  name: string;
  category?: string;
  description: string | null;
  createdAt?: string;
  workload: WorkloadInput;
  estimation: EstimationResult;
  savedRecord?: SavedScenarioRecord;
}

export function ScenarioDetailView({
  mode,
  id,
  name,
  category,
  description,
  createdAt,
  workload,
  estimation,
  savedRecord,
}: ScenarioDetailViewProps) {
  const isDemo = mode === "demo";
  const backHref = isDemo ? "/scenarios?tab=demo" : "/scenarios";
  const backLabel = isDemo
    ? "Back to Demo Scenarios"
    : "Back to Saved Scenarios";

  const formattedSavedDate = createdAt
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(new Date(createdAt))
    : null;

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      {/* Dark Editorial Reveal Header */}
      <section className="border-b border-[#292929] bg-[#080808] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href={backHref}
            className="cw-enter inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-4 py-1.5 text-xs font-semibold text-[#A1A1AA] transition-colors hover:border-[#8B5CF6] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#8B5CF6]" />
            {backLabel}
          </Link>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="cw-enter-delay-1 flex flex-wrap items-center gap-2.5">
                {isDemo ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Demo Example · Not Saved in Neon
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/40 bg-[#16A34A]/15 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
                    <Database className="h-3.5 w-3.5" />
                    Saved in Neon PostgreSQL
                  </span>
                )}
                {category && (
                  <span className="rounded-full border border-[#292929] bg-[#161616] px-3 py-1 text-xs font-medium text-[#D4D4D8]">
                    {category}
                  </span>
                )}
              </div>

              <h1 className="cw-enter-delay-1 mt-4 text-3xl font-bold tracking-[-0.04em] text-white sm:text-5xl">
                {name}
                <span className="text-[#8B5CF6]">.</span>
              </h1>

              {description && (
                <p className="cw-enter-delay-2 mt-3 max-w-2xl text-base leading-relaxed text-[#A1A1AA]">
                  {description}
                </p>
              )}

              <p className="cw-enter-delay-2 mt-3 font-mono text-xs text-[#71717A]">
                {isDemo ? (
                  <>
                    Catalog ID: {id} · Computed live via ABES Cloud engine
                  </>
                ) : (
                  <>
                    Scenario ID: {id} · Share URL: /scenario/{id}
                    {formattedSavedDate ? ` · Saved ${formattedSavedDate} IST` : ""}
                  </>
                )}
              </p>
            </div>

            <div className="cw-enter-delay-2 shrink-0">
              {isDemo ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/?demo=${encodeURIComponent(id)}#workload-workspace`}
                    className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                  >
                    Analyse This Scenario
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : savedRecord ? (
                <ShareScenarioActions scenario={savedRecord} />
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Workload Input Overview Strip */}
      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-8 text-[#171717]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#71717A]">
              Workload Overview &amp; Governance Inputs
            </h2>
            <span className="text-xs font-medium text-[#71717A]">
              Tier: IaaS {workload.iaasTier ?? "small"} · 24h curve points:{" "}
              {workload.trafficCurve.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <TiltCard className="cw-white-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#71717A]">
                <Users className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Users
              </div>
              <p className="mt-2 font-mono text-xl font-bold text-[#171717] tabular-nums">
                {formatNumber(workload.users)}
              </p>
            </TiltCard>

            <TiltCard className="cw-white-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#71717A]">
                <Activity className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Peak Traffic
              </div>
              <p className="mt-2 font-mono text-xl font-bold text-[#171717] tabular-nums">
                {estimation.summary.peakTrafficRps} req/s
              </p>
            </TiltCard>

            <TiltCard className="cw-white-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#71717A]">
                <HardDrive className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Storage
              </div>
              <p className="mt-2 font-mono text-xl font-bold text-[#171717] tabular-nums">
                {formatNumber(workload.storageGb)} GB
              </p>
            </TiltCard>

            <TiltCard className="cw-white-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#71717A]">
                <Network className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Data Out
              </div>
              <p className="mt-2 font-mono text-xl font-bold text-[#171717] tabular-nums">
                {formatNumber(workload.dataTransferGb)} GB
              </p>
            </TiltCard>

            <TiltCard className="cw-white-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#71717A]">
                <Cpu className="h-3.5 w-3.5 text-[#8B5CF6]" />
                OS Control
              </div>
              <p className="mt-2 text-base font-bold text-[#171717]">
                {workload.osControlRequired ? "Required (Root)" : "Managed"}
              </p>
            </TiltCard>

            <TiltCard className="cw-white-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#71717A]">
                {workload.dataMustRemainOnCampus ? (
                  <Lock className="h-3.5 w-3.5 text-[#8B5CF6]" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                )}
                Residency
              </div>
              <p className="mt-2 text-base font-bold text-[#171717]">
                {workload.dataMustRemainOnCampus
                  ? "On-Campus Only"
                  : "Cloud Flexible"}
              </p>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Main Analytical Reveal */}
      <section className="bg-[#F7F7F7] py-10 text-[#171717] sm:py-14">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <KpiSummaryCards estimation={estimation} />
          </RevealOnScroll>

          <RevealOnScroll delayMs={60}>
            <CostComparisonSection estimation={estimation} />
          </RevealOnScroll>

          <RevealOnScroll delayMs={80}>
            <AutoScalingSimulator estimation={estimation} />
          </RevealOnScroll>

          <RevealOnScroll delayMs={100}>
            <RecommendationPanel estimation={estimation} />
          </RevealOnScroll>

          <RevealOnScroll delayMs={120}>
            <BonusAnalyticsSection estimation={estimation} />
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}

export function ScenarioNotFoundView({
  title = "Scenario Not Found",
  message = "This scenario link is invalid, expired, or has been deleted from Neon PostgreSQL.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="min-h-[80vh] bg-[#080808] py-20 text-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#292929] bg-[#111111] p-10 text-center sm:p-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#292929] bg-[#161616] text-[#8B5CF6]">
            <SearchX className="h-8 w-8" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#8B5CF6]">
            Scenario Unavailable
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-[#A1A1AA]">
            {message}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/scenarios"
              className="cw-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Saved Scenarios
            </Link>
            <Link
              href="/scenarios/new"
              className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#161616] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#8B5CF6]"
            >
              <Plus className="h-4 w-4 text-[#8B5CF6]" />
              Create New Scenario
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

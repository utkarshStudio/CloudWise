"use client";

import { useState } from "react";
import { WORKLOAD_PRESETS } from "@/config/cloudwise";
import { estimateWorkload } from "@/lib/estimate";
import type {
  EstimationResult,
  SavedScenarioRecord,
  WorkloadInput,
} from "@/lib/types";
import { AutoScalingSimulator } from "./AutoScalingSimulator";
import { BonusAnalyticsSection } from "./BonusAnalyticsSection";
import { CostComparisonSection } from "./CostComparisonSection";
import { HeroSection } from "./HeroSection";
import { KpiSummaryCards } from "./KpiSummaryCards";
import { LandingSections } from "./LandingSections";
import { RecommendationPanel } from "./RecommendationPanel";
import { SaveScenarioCard } from "./SaveScenarioCard";
import { useToast } from "./ToastProvider";
import { WorkloadForm } from "./WorkloadForm";

interface CloudWiseDashboardProps {
  initialWorkload?: WorkloadInput;
  initialEstimation?: EstimationResult;
  loadedScenarioTitle?: string | null;
  initialSavedScenarios?: SavedScenarioRecord[];
  dbConfigured?: boolean;
}

export function CloudWiseDashboard({
  initialWorkload,
  initialEstimation,
  loadedScenarioTitle = null,
  initialSavedScenarios = [],
  dbConfigured = false,
}: CloudWiseDashboardProps) {
  const { showToast } = useToast();
  const defaultWorkload = initialWorkload ?? WORKLOAD_PRESETS[0].input;
  const [workload, setWorkload] = useState<WorkloadInput>(defaultWorkload);
  const [estimation, setEstimation] = useState<EstimationResult>(
    () => initialEstimation ?? estimateWorkload(defaultWorkload)
  );
  const [savedScenarios, setSavedScenarios] = useState<SavedScenarioRecord[]>(
    initialSavedScenarios
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleAnalyze(nextWorkload: WorkloadInput) {
    setIsSubmitting(true);
    setServerError(null);
    setWorkload(nextWorkload);

    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextWorkload),
      });
      const data = await response.json();
      if (!response.ok) {
        const msg =
          data.error ?? "Server rejected workload parameters. Check inputs.";
        setServerError(msg);
        showToast(msg, "error");
        return;
      }
      setEstimation(data.estimation);
      showToast("Workload analysis updated.", "success");
    } catch {
      setEstimation(estimateWorkload(nextWorkload));
      setServerError(
        "Unable to reach /api/estimate; computed locally in browser."
      );
      showToast("API unreachable; calculated locally.", "info");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      {/* Existing Hero Preserved */}
      <HeroSection
        estimation={estimation}
        loadedScenarioTitle={loadedScenarioTitle}
      />

      {/* Interactive Advisor Studio (Off-White #F7F7F7 for Crisp White Card Elevation) */}
      <section
        id="workload-workspace"
        aria-label="Interactive CloudWise workspace"
        className="bg-[#F7F7F7] py-16 text-[#171717] sm:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="border-b border-[#E5E5E5] pb-7">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                Cloud Cost Intelligence
              </p>
              <h2 className="mt-2.5 text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[#171717] sm:text-5xl">
                Plan Your Cloud Architecture.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#52525B] sm:text-lg">
                Configure workload scale, compare ABES Cloud pricing, and simulate
                24-hour elasticity in real time.
              </p>
            </div>
          </div>

          <WorkloadForm
            value={workload}
            onSubmit={handleAnalyze}
            isSubmitting={isSubmitting}
            serverError={serverError}
            customScenarios={savedScenarios}
            dbConfigured={dbConfigured}
            onCustomScenarioCreated={(saved) => {
              setSavedScenarios((prev) => [saved, ...prev]);
              setWorkload(saved.workload);
              setEstimation(saved.estimation);
              setServerError(null);
            }}
            onCustomScenarioDeleted={(deletedId) => {
              setSavedScenarios((prev) =>
                prev.filter((item) => item.id !== deletedId)
              );
            }}
            onSelectCustomScenario={(selected) => {
              setWorkload(selected.workload);
              setEstimation(selected.estimation);
              setServerError(null);
              showToast(`Loaded "${selected.name}".`, "info");
            }}
          />

          <KpiSummaryCards estimation={estimation} />

          <CostComparisonSection estimation={estimation} />

          <AutoScalingSimulator estimation={estimation} />

          <RecommendationPanel estimation={estimation} />

          <BonusAnalyticsSection estimation={estimation} />

          <SaveScenarioCard
            workload={workload}
            onScenarioSaved={(saved) =>
              setSavedScenarios((prev) => [saved, ...prev])
            }
          />
        </div>
      </section>

      {/* Showcase Sections */}
      <LandingSections
        estimation={estimation}
        savedScenarios={savedScenarios}
        dbConfigured={dbConfigured}
      />
    </div>
  );
}

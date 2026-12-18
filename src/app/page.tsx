import { Suspense } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { CloudWiseDashboard } from "@/components/CloudWiseDashboard";
import { getDemoScenarioById } from "@/config/demoScenarios";
import { getScenarioById, isDatabaseConfigured, listScenarios } from "@/lib/db";
import type { SavedScenarioRecord } from "@/lib/types";

async function DashboardLoader({
  searchParams,
}: {
  searchParams: Promise<{
    scenarioId?: string | string[];
    demo?: string | string[];
  }>;
}) {
  await connection();
  const resolvedParams = await searchParams;
  const rawId = Array.isArray(resolvedParams.scenarioId)
    ? resolvedParams.scenarioId[0]
    : resolvedParams.scenarioId;
  const rawDemoId = Array.isArray(resolvedParams.demo)
    ? resolvedParams.demo[0]
    : resolvedParams.demo;

  const demoScenario = rawDemoId ? getDemoScenarioById(rawDemoId) : null;

  const dbConfigured = isDatabaseConfigured();
  let loadedScenario = null;
  let savedScenarios: SavedScenarioRecord[] = [];

  if (dbConfigured) {
    try {
      savedScenarios = await listScenarios(20);
      if (!demoScenario && rawId && z.string().uuid().safeParse(rawId).success) {
        loadedScenario = await getScenarioById(rawId);
      }
    } catch {
      savedScenarios = [];
      loadedScenario = null;
    }
  }

  return (
    <CloudWiseDashboard
      initialWorkload={demoScenario?.workload ?? loadedScenario?.workload}
      initialEstimation={demoScenario?.estimation ?? loadedScenario?.estimation}
      loadedScenarioTitle={
        demoScenario
          ? `${demoScenario.name} (Demo Example)`
          : (loadedScenario?.name ?? null)
      }
      initialSavedScenarios={savedScenarios}
      dbConfigured={dbConfigured}
    />
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    scenarioId?: string | string[];
    demo?: string | string[];
  }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
          <div
            className="h-72 animate-pulse rounded-3xl border"
            style={{
              backgroundColor: "var(--cw-card)",
              borderColor: "var(--cw-border)",
            }}
          />
          <div
            className="h-56 animate-pulse rounded-3xl border"
            style={{
              backgroundColor: "var(--cw-card)",
              borderColor: "var(--cw-border)",
            }}
          />
        </div>
      }
    >
      <DashboardLoader searchParams={searchParams} />
    </Suspense>
  );
}

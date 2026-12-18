import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { z } from "zod";
import {
  ScenarioDetailView,
  ScenarioNotFoundView,
} from "@/components/ScenarioDetailView";
import { getScenarioById, isDatabaseConfigured } from "@/lib/db";
import { ArrowLeft, Database } from "lucide-react";

async function SharedScenarioLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  if (!isDatabaseConfigured()) {
    return (
      <div className="min-h-[80vh] bg-[#F7F7F7] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="cw-white-card rounded-3xl p-10 text-center">
            <Database className="mx-auto h-10 w-10 text-[#D97706]" />
            <h1 className="mt-4 text-2xl font-bold text-[#171717]">
              Neon PostgreSQL Not Configured
            </h1>
            <p className="mt-2 text-sm text-[#525252]">
              Configure <code className="font-mono">DATABASE_URL</code> to view
              shared scenarios from PostgreSQL.
            </p>
            <Link
              href="/"
              className="cw-btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!z.string().uuid().safeParse(id).success) {
    return (
      <ScenarioNotFoundView
        title="Invalid Scenario Link"
        message="The requested scenario identifier is not a valid UUID."
      />
    );
  }

  let scenario = null;
  let dbError: string | null = null;
  try {
    scenario = await getScenarioById(id);
  } catch (err) {
    dbError =
      err instanceof Error
        ? err.message
        : "Failed to load scenario from Neon PostgreSQL.";
  }

  if (dbError) {
    return (
      <div className="min-h-[80vh] bg-[#F7F7F7] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="cw-white-card rounded-3xl border border-[#FECDD3] p-10 text-center">
            <Database className="mx-auto h-10 w-10 text-[#E11D48]" />
            <h1 className="mt-4 text-2xl font-bold text-[#171717]">
              Unable to Load Scenario
            </h1>
            <p className="mt-2 text-sm text-[#E11D48]">{dbError}</p>
            <Link
              href="/scenarios"
              className="cw-btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Saved Scenarios
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!scenario) {
    return (
      <ScenarioNotFoundView
        title="Scenario Not Found"
        message="This saved scenario may have been deleted or does not exist in Neon PostgreSQL."
      />
    );
  }

  return (
    <ScenarioDetailView
      mode="saved"
      id={scenario.id}
      name={scenario.name}
      description={scenario.description}
      createdAt={scenario.createdAt}
      workload={scenario.workload}
      estimation={scenario.estimation}
      savedRecord={scenario}
    />
  );
}

export default function SharedScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-44 animate-pulse rounded-3xl border border-[#292929] bg-[#111111]" />
          <div className="h-96 animate-pulse rounded-3xl border border-[#E5E5E5] bg-white" />
        </div>
      }
    >
      <SharedScenarioLoader params={params} />
    </Suspense>
  );
}

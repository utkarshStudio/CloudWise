import { Suspense } from "react";
import {
  ScenarioDetailView,
  ScenarioNotFoundView,
} from "@/components/ScenarioDetailView";
import { getDemoScenarioById } from "@/config/demoScenarios";

async function DemoScenarioLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const demo = getDemoScenarioById(id);

  if (!demo) {
    return (
      <ScenarioNotFoundView
        title="Demo Scenario Not Found"
        message="The requested demo blueprint could not be found in the CloudWise catalog."
      />
    );
  }

  return (
    <ScenarioDetailView
      mode="demo"
      id={demo.id}
      name={demo.name}
      category={demo.category}
      description={demo.description}
      workload={demo.workload}
      estimation={demo.estimation}
    />
  );
}

export default function DemoScenarioDetailPage({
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
      <DemoScenarioLoader params={params} />
    </Suspense>
  );
}

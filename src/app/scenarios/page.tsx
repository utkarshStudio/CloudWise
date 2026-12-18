import { Suspense } from "react";
import { connection } from "next/server";
import { ScenariosClient } from "@/components/ScenariosClient";
import { getEvaluatedDemoScenarios } from "@/config/demoScenarios";
import { isDatabaseConfigured, listScenarios } from "@/lib/db";
import type { SavedScenarioRecord } from "@/lib/types";

async function ScenariosListLoader({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  await connection();
  const resolved = await searchParams;
  const tabParam = Array.isArray(resolved.tab) ? resolved.tab[0] : resolved.tab;
  const initialTab = tabParam === "demo" ? "demo" : "my";

  const dbConfigured = isDatabaseConfigured();
  let scenarios: SavedScenarioRecord[] = [];
  let dbError: string | null = null;

  if (dbConfigured) {
    try {
      scenarios = await listScenarios();
    } catch (err) {
      dbError =
        err instanceof Error
          ? err.message
          : "Failed to query scenarios from Neon PostgreSQL.";
    }
  }

  const demoScenarios = getEvaluatedDemoScenarios();

  return (
    <ScenariosClient
      initialScenarios={scenarios}
      demoScenarios={demoScenarios}
      initialTab={initialTab}
      dbConfigured={dbConfigured}
      dbError={dbError}
    />
  );
}

export default function ScenariosPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div>
          <div className="min-h-[58svh] border-b border-[#292929] bg-[#080808]" />
          <div className="bg-[#F7F7F7] py-14">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 md:grid-cols-2 sm:px-6 lg:px-8">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-64 animate-pulse rounded-3xl border border-[#E5E5E5] bg-white"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <ScenariosListLoader searchParams={searchParams} />
    </Suspense>
  );
}

import { Suspense } from "react";
import { connection } from "next/server";
import { CompareScenariosClient } from "@/components/CompareScenariosClient";
import { isDatabaseConfigured, listScenarios } from "@/lib/db";
import type { SavedScenarioRecord } from "@/lib/types";

async function CompareLoader({
  searchParams,
}: {
  searchParams: Promise<{ a?: string | string[]; b?: string | string[] }>;
}) {
  await connection();
  const sp = await searchParams;
  const a = Array.isArray(sp.a) ? sp.a[0] : sp.a;
  const b = Array.isArray(sp.b) ? sp.b[0] : sp.b;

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
          : "Failed to load saved scenarios for comparison.";
    }
  }

  return (
    <CompareScenariosClient
      scenarios={scenarios}
      initialA={a}
      initialB={b}
      dbConfigured={dbConfigured}
      dbError={dbError}
    />
  );
}

export default function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string | string[]; b?: string | string[] }>;
}) {
  return (
    <div>
      <section
        className="border-b py-12 transition-colors duration-300 sm:py-16"
        style={{
          backgroundColor: "var(--cw-hero-bg)",
          borderColor: "var(--cw-hero-border)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p
            className="cw-enter text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: "#8B5CF6" }}
          >
            Side-by-Side Architecture Diff
          </p>
          <h1
            className="cw-enter-delay-1 mt-3 text-3xl font-bold tracking-[-0.04em] sm:text-5xl"
            style={{ color: "var(--cw-hero-text)" }}
          >
            Compare Saved Scenarios<span style={{ color: "#8B5CF6" }}>.</span>
          </h1>
          <p
            className="cw-enter-delay-2 mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--cw-hero-subtext)" }}
          >
            Evaluate cost deltas, compute/storage/transfer splits, traffic
            curves, SLA exposure, and architecture trade-offs side-by-side.
          </p>
        </div>
      </section>

      <section className="bg-[#F7F7F7] py-10 text-[#171717] sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-52 animate-pulse rounded-2xl border border-[#E5E5E5] bg-white" />
            }
          >
            <CompareLoader searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

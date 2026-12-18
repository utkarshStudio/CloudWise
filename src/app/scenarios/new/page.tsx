import { Suspense } from "react";
import { connection } from "next/server";
import { CreateScenarioWizard } from "@/components/CreateScenarioWizard";
import { isDatabaseConfigured } from "@/lib/db";

async function CreateScenarioLoader() {
  await connection();
  const dbConfigured = isDatabaseConfigured();
  return <CreateScenarioWizard dbConfigured={dbConfigured} />;
}

export default function NewScenarioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080808] py-16">
          <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
            <div className="h-48 animate-pulse rounded-3xl border border-[#292929] bg-[#111111]" />
            <div className="h-96 animate-pulse rounded-3xl border border-[#292929] bg-[#111111]" />
          </div>
        </div>
      }
    >
      <CreateScenarioLoader />
    </Suspense>
  );
}

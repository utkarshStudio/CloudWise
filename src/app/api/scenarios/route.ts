import { connection, NextRequest, NextResponse } from "next/server";
import {
  createScenario,
  isDatabaseConfigured,
  listScenarios,
} from "@/lib/db";
import { estimateWorkload } from "@/lib/estimate";
import { saveScenarioSchema } from "@/lib/validation";

export async function GET() {
  await connection();
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Neon PostgreSQL is not configured. Set DATABASE_URL in environment variables to view saved scenarios.",
        code: "DB_UNCONFIGURED",
        scenarios: [],
      },
      { status: 503 }
    );
  }

  try {
    const scenarios = await listScenarios();
    return NextResponse.json({ scenarios });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load saved scenarios.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Neon PostgreSQL is not configured. Set DATABASE_URL in environment variables to save scenarios.",
        code: "DB_UNCONFIGURED",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = saveScenarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 422 }
    );
  }

  try {
    const estimation = estimateWorkload(parsed.data.workload);
    const scenario = await createScenario({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      workload: parsed.data.workload,
      estimation,
    });

    return NextResponse.json(
      {
        scenario,
        shareUrl: `/scenarios/${scenario.id}`,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save scenario.",
      },
      { status: 500 }
    );
  }
}

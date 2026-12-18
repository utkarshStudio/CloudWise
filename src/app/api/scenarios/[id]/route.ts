import { connection, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteScenarioById,
  getScenarioById,
  isDatabaseConfigured,
} from "@/lib/db";

const uuidSchema = z.string().uuid();

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured.", code: "DB_UNCONFIGURED" },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid scenario ID format." },
      { status: 400 }
    );
  }

  try {
    const scenario = await getScenarioById(id);
    if (!scenario) {
      return NextResponse.json(
        { error: "Scenario not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ scenario });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to fetch scenario.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured.", code: "DB_UNCONFIGURED" },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid scenario ID format." },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteScenarioById(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Scenario not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete scenario.",
      },
      { status: 500 }
    );
  }
}

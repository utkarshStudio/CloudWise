import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { EstimationResult, SavedScenarioRecord, WorkloadInput } from "./types";

let schemaInitPromise: Promise<void> | null = null;
let schemaInitUrl: string | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
  );
}

export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL environment variable is not configured.");
  }
  return neon(url);
}

export async function ensureScenariosTable(): Promise<void> {
  const currentUrl = process.env.DATABASE_URL?.trim() ?? null;
  if (!schemaInitPromise || schemaInitUrl !== currentUrl) {
    schemaInitUrl = currentUrl;
    schemaInitPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS scenarios (
          id UUID PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          description VARCHAR(300),
          is_demo BOOLEAN NOT NULL DEFAULT FALSE,
          workload JSONB NOT NULL,
          estimation JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE scenarios
          ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_scenarios_created_at ON scenarios (created_at DESC)
      `;
      await sql`
        DELETE FROM scenarios WHERE is_demo = TRUE
      `;
    })().catch((err) => {
      schemaInitPromise = null;
      schemaInitUrl = null;
      throw err;
    });
  }
  return schemaInitPromise;
}

interface ScenarioRow {
  id: string;
  name: string;
  description: string | null;
  is_demo: boolean;
  workload: WorkloadInput;
  estimation: EstimationResult;
  created_at: string | Date;
}

function mapRow(row: ScenarioRow): SavedScenarioRecord {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isDemo: Boolean(row.is_demo),
    workload: row.workload,
    estimation: row.estimation,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export async function listScenarios(limit = 50): Promise<SavedScenarioRecord[]> {
  await ensureScenariosTable();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, name, description, is_demo, workload, estimation, created_at
    FROM scenarios
    WHERE is_demo = FALSE
    ORDER BY created_at DESC, name ASC
    LIMIT ${limit}
  `) as unknown as ScenarioRow[];
  return rows.map(mapRow);
}

export async function getScenarioById(
  id: string
): Promise<SavedScenarioRecord | null> {
  await ensureScenariosTable();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, name, description, is_demo, workload, estimation, created_at
    FROM scenarios
    WHERE id = ${id}::uuid AND is_demo = FALSE
    LIMIT 1
  `) as unknown as ScenarioRow[];
  if (rows.length === 0) return null;
  return mapRow(rows[0]);
}

export async function createScenario(params: {
  name: string;
  description: string | null;
  workload: WorkloadInput;
  estimation: EstimationResult;
}): Promise<SavedScenarioRecord> {
  await ensureScenariosTable();
  const sql = getSql();
  const id = crypto.randomUUID();
  const workloadJson = JSON.stringify(params.workload);
  const estimationJson = JSON.stringify(params.estimation);

  const rows = (await sql`
    INSERT INTO scenarios (id, name, description, is_demo, workload, estimation)
    VALUES (
      ${id}::uuid,
      ${params.name},
      ${params.description},
      FALSE,
      ${workloadJson}::jsonb,
      ${estimationJson}::jsonb
    )
    RETURNING id, name, description, is_demo, workload, estimation, created_at
  `) as unknown as ScenarioRow[];

  return mapRow(rows[0]);
}

export async function deleteScenarioById(id: string): Promise<boolean> {
  await ensureScenariosTable();
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM scenarios
    WHERE id = ${id}::uuid
    RETURNING id
  `) as unknown as Array<{ id: string }>;
  return rows.length > 0;
}

export async function checkDatabaseHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, connected: false };
  }
  try {
    const sql = getSql();
    await sql`SELECT 1`;
    return { configured: true, connected: true };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      error: err instanceof Error ? err.message : "Database connection failed",
    };
  }
}

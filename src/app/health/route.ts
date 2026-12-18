import { connection, NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/db";

export async function GET() {
  await connection();
  const db = await checkDatabaseHealth();
  const status = db.configured && !db.connected ? "degraded" : "ok";
  const httpCode = status === "ok" ? 200 : 503;

  return NextResponse.json(
    {
      status,
      service: "CloudWise",
      problem: 2,
      timestamp: new Date().toISOString(),
      database: db.configured
        ? db.connected
          ? "connected"
          : "error"
        : "unconfigured",
      ...(db.error ? { databaseError: db.error } : {}),
    },
    { status: httpCode }
  );
}

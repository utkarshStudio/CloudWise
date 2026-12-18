import { execSync } from "node:child_process";
import { connection, NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/db";

function getDeployedCommitSha(): string {
  const envCommit =
    process.env.VERCEL_GIT_COMMIT_SHA?.trim() ||
    process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.trim() ||
    process.env.GIT_COMMIT_SHA?.trim() ||
    process.env.GITHUB_SHA?.trim();

  if (envCommit) {
    return envCommit;
  }

  try {
    const sha = execSync("git rev-parse HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    return sha || "unavailable";
  } catch {
    return "unavailable";
  }
}

export async function GET() {
  await connection();
  const db = await checkDatabaseHealth();
  const status = db.configured && !db.connected ? "error" : "ok";
  const httpCode = status === "ok" ? 200 : 503;

  return NextResponse.json(
    {
      roll_no: "2500320101264",
      problem: "Problem 2",
      commit: getDeployedCommitSha(),
      status,
      service: "CloudWise",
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

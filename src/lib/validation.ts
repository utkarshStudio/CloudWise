import { z } from "zod";

export const iaasTierSchema = z.enum(["small", "medium", "large"]);

export const workloadInputSchema = z.object({
  users: z.coerce
    .number({ message: "Users must be a number" })
    .int("Users must be a whole number")
    .min(1, "At least 1 user is required")
    .max(1_000_000, "Users cannot exceed 1,000,000"),
  trafficCurve: z
    .array(
      z.coerce
        .number({ message: "Traffic values must be numbers" })
        .min(0, "Traffic req/s cannot be negative")
        .max(100_000, "Traffic req/s cannot exceed 100,000")
    )
    .length(24, "Traffic curve must contain exactly 24 hourly values (00:00–23:00)"),
  storageGb: z.coerce
    .number({ message: "Storage must be a number" })
    .min(0, "Storage GB cannot be negative")
    .max(1_000_000, "Storage GB cannot exceed 1,000,000"),
  dataTransferGb: z.coerce
    .number({ message: "Data transfer must be a number" })
    .min(0, "Data transfer GB cannot be negative")
    .max(1_000_000, "Data transfer GB cannot exceed 1,000,000"),
  osControlRequired: z.boolean(),
  dataMustRemainOnCampus: z.boolean(),
  iaasTier: iaasTierSchema.optional().default("small"),
});

export const saveScenarioSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Scenario name must be at least 2 characters")
    .max(100, "Scenario name cannot exceed 100 characters"),
  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters")
    .optional()
    .nullable(),
  workload: workloadInputSchema,
});

export type ValidatedWorkloadInput = z.infer<typeof workloadInputSchema>;
export type ValidatedSaveScenarioInput = z.infer<typeof saveScenarioSchema>;

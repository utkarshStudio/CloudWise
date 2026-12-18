import { round2 } from "./autoscaling";
import { calculateBreakEven } from "./breakeven";
import { calculateCosts } from "./calculator";
import { evaluateRecommendations } from "./recommendations";
import type {
  EstimationResult,
  WorkloadInput,
  WorkloadSummaryMetrics,
} from "./types";

export function estimateWorkload(input: WorkloadInput): EstimationResult {
  const selectedIaasTier = input.iaasTier ?? "small";
  const normalizedInput: WorkloadInput = {
    ...input,
    iaasTier: selectedIaasTier,
  };

  const peakTrafficRps = round2(Math.max(...normalizedInput.trafficCurve));
  const minTrafficRps = round2(Math.min(...normalizedInput.trafficCurve));
  const avgTrafficRps = round2(
    normalizedInput.trafficCurve.reduce((sum, val) => sum + val, 0) / 24
  );
  const peakToAvgRatio = round2(
    avgTrafficRps > 0 ? peakTrafficRps / avgTrafficRps : 1
  );

  const summary: WorkloadSummaryMetrics = {
    users: normalizedInput.users,
    peakTrafficRps,
    avgTrafficRps,
    minTrafficRps,
    peakToAvgRatio,
    storageGb: normalizedInput.storageGb,
    dataTransferGb: normalizedInput.dataTransferGb,
    osControlRequired: normalizedInput.osControlRequired,
    dataMustRemainOnCampus: normalizedInput.dataMustRemainOnCampus,
    selectedIaasTier,
  };

  const { autoScaling, mixedPlan, costs } = calculateCosts(normalizedInput);
  const recommendation = evaluateRecommendations(
    normalizedInput,
    summary,
    costs
  );
  const breakEven = calculateBreakEven(
    costs,
    recommendation.estimatedMonthlyCost
  );

  return {
    summary,
    costs,
    autoScaling,
    mixedPlan,
    recommendation,
    breakEven,
  };
}

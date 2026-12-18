import { RECOMMENDATION_THRESHOLDS } from "@/config/cloudwise";
import { round2 } from "./autoscaling";
import type {
  CostOptionBreakdown,
  DeploymentModel,
  RecommendationResult,
  RuleEvaluation,
  ServiceModel,
  WorkloadInput,
  WorkloadSummaryMetrics,
} from "./types";

export function evaluateRecommendations(
  input: WorkloadInput,
  summary: WorkloadSummaryMetrics,
  costs: {
    onDemandIaas: CostOptionBreakdown;
    reservedIaas: CostOptionBreakdown;
    mixedIaas: CostOptionBreakdown;
    paas: CostOptionBreakdown;
    saas: CostOptionBreakdown;
    onPremise: CostOptionBreakdown;
  }
): RecommendationResult {
  const {
    campusBurstRatio,
    hybridBurstPeakRps,
    saasCostAdvantageRatio,
    saasMaxPeakRps,
    communityMinUsers,
    communityMinStorageGb,
    communityMaxBurstRatio,
  } = RECOMMENDATION_THRESHOLDS;

  const evaluatedRules: RuleEvaluation[] = [];
  const serviceRationale: string[] = [];
  const deploymentRationale: string[] = [];

  // 1. Service Model Evaluation (IaaS vs PaaS vs SaaS)
  let recommendedServiceModel: ServiceModel;

  const bestIaasOption = [
    costs.onDemandIaas,
    costs.reservedIaas,
    costs.mixedIaas,
  ].reduce((min, cur) =>
    cur.totalMonthlyCost < min.totalMonthlyCost ? cur : min
  );

  const ruleSm1Triggered = input.osControlRequired;
  evaluatedRules.push({
    id: "SM-1",
    category: "Service Model",
    title: "OS-Level Control Gate",
    condition: "osControlRequired === true",
    triggered: ruleSm1Triggered,
    outcome: ruleSm1Triggered ? "IaaS" : "Continue to PaaS/SaaS evaluation",
    explanation: ruleSm1Triggered
      ? "Root OS access, custom kernels, or system daemons require full VM virtualization (IaaS); PaaS and SaaS abstract the host OS."
      : "No OS-level control required, enabling higher-level managed PaaS or turnkey SaaS.",
  });

  const saasEligible =
    !input.osControlRequired &&
    !input.dataMustRemainOnCampus &&
    summary.peakTrafficRps <= saasMaxPeakRps &&
    costs.saas.totalMonthlyCost <=
      costs.paas.totalMonthlyCost * saasCostAdvantageRatio;

  evaluatedRules.push({
    id: "SM-2",
    category: "Service Model",
    title: "Turnkey SaaS Cost & Fit Check",
    condition: `!osControlRequired && !dataMustRemainOnCampus && peakRps <= ${saasMaxPeakRps} && saasCost <= ${saasCostAdvantageRatio} × paasCost`,
    triggered: !ruleSm1Triggered && saasEligible,
    outcome: !ruleSm1Triggered && saasEligible ? "SaaS" : "Evaluate PaaS",
    explanation:
      !ruleSm1Triggered && saasEligible
        ? `At ${input.users} users and ${summary.peakTrafficRps} req/s peak, SaaS (₹${costs.saas.totalMonthlyCost.toLocaleString(
            "en-IN"
          )}/mo) undercuts PaaS (₹${costs.paas.totalMonthlyCost.toLocaleString(
            "en-IN"
          )}/mo) while eliminating runtime maintenance.`
        : "Workload scale, campus residency, or per-user SaaS pricing makes PaaS or IaaS more suitable.",
  });

  const ruleSm3Triggered = !ruleSm1Triggered && !saasEligible;
  evaluatedRules.push({
    id: "SM-3",
    category: "Service Model",
    title: "Managed PaaS Default for Elastic Apps",
    condition: "!osControlRequired && !saasEligible",
    triggered: ruleSm3Triggered,
    outcome: ruleSm3Triggered ? "PaaS" : "Not selected",
    explanation:
      "PaaS provides 150 req/s managed instances at ₹6/hr with automated runtime patching and horizontal scaling without OS overhead.",
  });

  if (ruleSm1Triggered) {
    recommendedServiceModel = "IaaS";
    serviceRationale.push(
      "OS-level control is required, ruling out PaaS and SaaS abstractions."
    );
    serviceRationale.push(
      `Optimal IaaS purchasing plan is ${bestIaasOption.label} at ₹${bestIaasOption.totalMonthlyCost.toLocaleString(
        "en-IN"
      )}/month.`
    );
  } else if (saasEligible) {
    recommendedServiceModel = "SaaS";
    serviceRationale.push(
      `SaaS (₹${costs.saas.totalMonthlyCost.toLocaleString(
        "en-IN"
      )}/mo) is cheaper than managed PaaS (₹${costs.paas.totalMonthlyCost.toLocaleString(
        "en-IN"
      )}/mo) for ${input.users} users.`
    );
    serviceRationale.push(
      `Peak traffic (${summary.peakTrafficRps} req/s) stays within turnkey SaaS fit threshold (≤ ${saasMaxPeakRps} req/s).`
    );
  } else {
    recommendedServiceModel = "PaaS";
    serviceRationale.push(
      "No OS-level control is required, allowing managed PaaS orchestration (150 req/s/instance @ ₹6/hr)."
    );
    serviceRationale.push(
      `PaaS manages ${summary.peakTrafficRps} req/s peak traffic (burst ratio ${summary.peakToAvgRatio}x) without VM administration.`
    );
  }

  // 2. Deployment Model Evaluation (Public vs Private vs Hybrid vs Community)
  let recommendedDeploymentModel: DeploymentModel;

  const isHybridCandidate =
    input.dataMustRemainOnCampus &&
    summary.peakToAvgRatio > campusBurstRatio &&
    summary.peakTrafficRps > hybridBurstPeakRps;

  const isPrivateCandidate = input.dataMustRemainOnCampus && !isHybridCandidate;

  const isCommunityCandidate =
    !input.dataMustRemainOnCampus &&
    !input.osControlRequired &&
    input.users >= communityMinUsers &&
    input.storageGb >= communityMinStorageGb &&
    summary.peakToAvgRatio <= communityMaxBurstRatio &&
    recommendedServiceModel !== "SaaS";

  const isPublicCandidate =
    !input.dataMustRemainOnCampus && !isCommunityCandidate;

  evaluatedRules.push({
    id: "DM-1",
    category: "Deployment Model",
    title: "Campus Residency + Burst Offload -> Hybrid",
    condition: `dataMustRemainOnCampus && peakToAvgRatio > ${campusBurstRatio} && peakRps > ${hybridBurstPeakRps}`,
    triggered: isHybridCandidate,
    outcome: isHybridCandidate ? "Hybrid" : "Not triggered",
    explanation: isHybridCandidate
      ? `Data remains on campus while ${summary.peakToAvgRatio}x traffic spikes (${summary.peakTrafficRps} req/s peak) burst stateless compute to public cloud.`
      : "Either campus residency is not required or traffic burst does not justify hybrid bursting.",
  });

  evaluatedRules.push({
    id: "DM-2",
    category: "Deployment Model",
    title: "Strict Campus Data Residency -> Private",
    condition: "dataMustRemainOnCampus && !isHybridCandidate",
    triggered: isPrivateCandidate,
    outcome: isPrivateCandidate ? "Private" : "Not triggered",
    explanation: isPrivateCandidate
      ? `Data must stay on campus and traffic ratio (${summary.peakToAvgRatio}x) fits dedicated on-campus private infrastructure.`
      : "Campus residency constraint is not active or workload bursts into Hybrid.",
  });

  evaluatedRules.push({
    id: "DM-3",
    category: "Deployment Model",
    title: "Institutional Shared Cohort -> Community",
    condition: `!dataMustRemainOnCampus && !osControlRequired && users >= ${communityMinUsers} && storageGb >= ${communityMinStorageGb} && peakToAvgRatio <= ${communityMaxBurstRatio}`,
    triggered: isCommunityCandidate,
    outcome: isCommunityCandidate ? "Community" : "Not triggered",
    explanation: isCommunityCandidate
      ? `Steady multi-department workload (${input.users} users, ${input.storageGb} GB, ${summary.peakToAvgRatio}x ratio) aligns with a shared academic Community Cloud.`
      : "Workload is either too small, too bursty, requires root OS control, or fits Public/Private deployment.",
  });

  evaluatedRules.push({
    id: "DM-4",
    category: "Deployment Model",
    title: "Elastic Multi-Tenant Cloud -> Public",
    condition: "!dataMustRemainOnCampus && !isCommunityCandidate",
    triggered: isPublicCandidate,
    outcome: isPublicCandidate ? "Public" : "Not triggered",
    explanation: isPublicCandidate
      ? "No campus residency restriction; Public Cloud maximizes elasticity, pay-as-you-go scaling, and zero upfront CapEx."
      : "Campus residency or community governance rules selected another deployment model.",
  });

  if (isHybridCandidate) {
    recommendedDeploymentModel = "Hybrid";
    deploymentRationale.push(
      "Data residency requires sensitive databases to remain on campus."
    );
    deploymentRationale.push(
      `High traffic burst ratio (${summary.peakToAvgRatio}x, ${summary.peakTrafficRps} req/s peak) makes over-provisioning on-campus hardware wasteful; stateless web tier bursts to public cloud.`
    );
  } else if (isPrivateCandidate) {
    recommendedDeploymentModel = "Private";
    deploymentRationale.push(
      "Campus data residency is mandatory, keeping storage and compute inside the institutional perimeter."
    );
    deploymentRationale.push(
      `Traffic variability (${summary.peakToAvgRatio}x) is predictable enough for dedicated private / on-premise capacity (₹${costs.onPremise.totalMonthlyCost.toLocaleString(
        "en-IN"
      )}/mo amortized).`
    );
  } else if (isCommunityCandidate) {
    recommendedDeploymentModel = "Community";
    deploymentRationale.push(
      `Steady institutional workload (${input.users} users, ${input.storageGb} GB storage, ${summary.peakToAvgRatio}x ratio) fits shared ABES/academic consortium governance.`
    );
    deploymentRationale.push(
      "Community cloud pools compliance and storage overhead across partner institutions without full private hardware CapEx."
    );
  } else {
    recommendedDeploymentModel = "Public";
    deploymentRationale.push(
      "Data is cleared for off-campus hosting, unlocking elastic Public Cloud capacity."
    );
    deploymentRationale.push(
      "Public Cloud eliminates the ₹2,40,000 upfront hardware commitment and scales dynamically with hourly demand."
    );
  }

  // 3. Purchasing Optimization Rule (Cost Anchor for Dashboard)
  let chosenCostOption: CostOptionBreakdown;
  if (recommendedServiceModel === "SaaS") {
    chosenCostOption = costs.saas;
  } else if (recommendedServiceModel === "PaaS") {
    chosenCostOption =
      recommendedDeploymentModel === "Private" &&
      costs.onPremise.totalMonthlyCost < costs.paas.totalMonthlyCost
        ? costs.onPremise
        : costs.paas;
  } else {
    // IaaS
    chosenCostOption =
      recommendedDeploymentModel === "Private" &&
      costs.onPremise.totalMonthlyCost < bestIaasOption.totalMonthlyCost
        ? costs.onPremise
        : bestIaasOption;
  }

  const mixedSavingsVsOnDemand = round2(
    costs.onDemandIaas.totalMonthlyCost - costs.mixedIaas.totalMonthlyCost
  );
  evaluatedRules.push({
    id: "OPT-1",
    category: "Cost Optimization",
    title: "Reserved + On-Demand Mixed Plan Savings",
    condition: "mixedIaasCost < onDemandIaasCost",
    triggered: mixedSavingsVsOnDemand > 0,
    outcome:
      mixedSavingsVsOnDemand > 0
        ? `Save ₹${mixedSavingsVsOnDemand.toLocaleString("en-IN")}/mo with Mixed IaaS`
        : "Pure On-Demand matches Mixed IaaS",
    explanation:
      mixedSavingsVsOnDemand > 0
        ? "Combining 24/7 Reserved baseline instances (40% off) with On-Demand burst beats pure On-Demand and pure Reserved."
        : "Traffic is highly spiky so 0 Reserved instances (100% On-Demand) is already optimal.",
  });

  return {
    recommendedServiceModel,
    recommendedDeploymentModel,
    recommendedCostOptionKey: chosenCostOption.key,
    recommendedCostOptionLabel: chosenCostOption.label,
    estimatedMonthlyCost: chosenCostOption.totalMonthlyCost,
    serviceRationale,
    deploymentRationale,
    evaluatedRules,
  };
}

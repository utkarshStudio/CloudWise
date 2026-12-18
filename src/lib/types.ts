import type { IaasTierKey } from "@/config/cloudwise";

export type ServiceModel = "IaaS" | "PaaS" | "SaaS";
export type DeploymentModel = "Public" | "Private" | "Hybrid" | "Community";

export interface WorkloadInput {
  users: number;
  trafficCurve: number[]; // Length 24, req/s per hour (0..23)
  storageGb: number;
  dataTransferGb: number;
  osControlRequired: boolean;
  dataMustRemainOnCampus: boolean;
  iaasTier?: IaasTierKey;
}

export interface CostOptionBreakdown {
  key:
    | "onDemandIaas"
    | "reservedIaas"
    | "paas"
    | "saas"
    | "onPremise"
    | "mixedIaas";
  label: string;
  modelCategory: ServiceModel | "On-Premise";
  computeCost: number;
  storageCost: number;
  transferCost: number;
  totalMonthlyCost: number;
  instanceDetails: string;
  notes: string;
}

export interface IaasTierComparison {
  tier: IaasTierKey;
  name: string;
  hourlyRate: number;
  capacityRps: number;
  onDemandComputeCost: number;
  reservedComputeCost: number;
  mixedComputeCost: number;
  peakRequiredInstances: number;
  optimalReservedCount: number;
}

export interface MixedPlanOption {
  reservedInstances: number;
  reservedMonthlyCost: number;
  onDemandBurstMonthlyCost: number;
  totalComputeCost: number;
  totalMonthlyCost: number;
}

export interface MixedPlanAnalysis {
  tier: IaasTierKey;
  tierName: string;
  optimalReservedInstances: number;
  maxOnDemandBurstInstances: number;
  peakRequiredInstances: number;
  reservedComputeCost: number;
  onDemandBurstComputeCost: number;
  totalComputeCost: number;
  storageCost: number;
  transferCost: number;
  totalMonthlyCost: number;
  savingsVsOnDemand: number;
  savingsVsReserved: number;
  sweep: MixedPlanOption[];
}

export interface AutoScalingHourPoint {
  hour: number;
  hourLabel: string;
  trafficRps: number;
  requiredInstances: number;
  activeInstances: number;
  fixedPeakInstances: number;
  capacityRps: number;
  targetCapacityRps: number;
  actualUtilisationPct: number;
  slaBreach: boolean;
  severeOverload: boolean;
  deficitRps: number;
  hourlyDynamicCost: number;
  hourlyFixedCost: number;
}

export interface AutoScalingSimulation {
  tier: IaasTierKey;
  tierName: string;
  instanceCapacityRps: number;
  hourlyRate: number;
  targetUtilisationPct: number;
  minInstances: number;
  scaleUpDelayHours: number;
  peakTrafficRps: number;
  avgTrafficRps: number;
  peakRequiredInstances: number;
  dynamicInstanceHoursPerDay: number;
  fixedPeakInstanceHoursPerDay: number;
  monthlyDynamicComputeCost: number;
  monthlyFixedPeakComputeCost: number;
  monthlySavings: number;
  overProvisioningWastePct: number;
  slaBreachCount: number;
  slaBreachHours: AutoScalingHourPoint[];
  hourlySeries: AutoScalingHourPoint[];
}

export interface RuleEvaluation {
  id: string;
  category: "Service Model" | "Deployment Model" | "Cost Optimization";
  title: string;
  condition: string;
  triggered: boolean;
  outcome: string;
  explanation: string;
}

export interface RecommendationResult {
  recommendedServiceModel: ServiceModel;
  recommendedDeploymentModel: DeploymentModel;
  recommendedCostOptionKey: CostOptionBreakdown["key"];
  recommendedCostOptionLabel: string;
  estimatedMonthlyCost: number;
  serviceRationale: string[];
  deploymentRationale: string[];
  evaluatedRules: RuleEvaluation[];
}

export interface BreakEvenPoint {
  month: number;
  onDemandIaasCumulative: number;
  reservedIaasCumulative: number;
  mixedIaasCumulative: number;
  paasCumulative: number;
  onPremiseCumulative: number;
}

export interface BreakEvenAnalysis {
  horizonMonths: number;
  onPremiseUpfrontCapex: number;
  onPremiseMonthlyOpex: number;
  breakEvenVsRecommendedMonth: number | null;
  breakEvenVsOnDemandMonth: number | null;
  breakEvenVsPaaSMonth: number | null;
  series: BreakEvenPoint[];
}

export interface WorkloadSummaryMetrics {
  users: number;
  peakTrafficRps: number;
  avgTrafficRps: number;
  minTrafficRps: number;
  peakToAvgRatio: number;
  storageGb: number;
  dataTransferGb: number;
  osControlRequired: boolean;
  dataMustRemainOnCampus: boolean;
  selectedIaasTier: IaasTierKey;
}

export interface EstimationResult {
  summary: WorkloadSummaryMetrics;
  costs: {
    onDemandIaas: CostOptionBreakdown;
    reservedIaas: CostOptionBreakdown;
    paas: CostOptionBreakdown;
    saas: CostOptionBreakdown;
    onPremise: CostOptionBreakdown;
    mixedIaas: CostOptionBreakdown;
    allOptions: CostOptionBreakdown[];
    iaasTierComparisons: IaasTierComparison[];
    cheapestOptionKey: CostOptionBreakdown["key"];
  };
  autoScaling: AutoScalingSimulation;
  mixedPlan: MixedPlanAnalysis;
  recommendation: RecommendationResult;
  breakEven: BreakEvenAnalysis;
}

export interface SavedScenarioRecord {
  id: string;
  name: string;
  description: string | null;
  isDemo: boolean;
  workload: WorkloadInput;
  estimation: EstimationResult;
  createdAt: string;
}

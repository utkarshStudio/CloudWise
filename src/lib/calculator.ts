import {
  ABES_CLOUD_RATE_CARD,
  type IaasTierKey,
} from "@/config/cloudwise";
import { round2, simulateAutoScaling } from "./autoscaling";
import type {
  CostOptionBreakdown,
  IaasTierComparison,
  MixedPlanAnalysis,
  MixedPlanOption,
  WorkloadInput,
} from "./types";

export function calculateMixedPlanForTier(
  activeInstances: number[],
  peakRequiredInstances: number,
  hourlyRate: number,
  storageCost: number,
  transferCost: number,
  tier: IaasTierKey,
  tierName: string,
  onDemandComputeCost: number,
  reservedComputeCost: number
): MixedPlanAnalysis {
  const { reservedIaas, daysPerMonth } = ABES_CLOUD_RATE_CARD;
  const reservedRatePerInstanceMonth =
    reservedIaas.billedHoursPerMonth *
    hourlyRate *
    (1 - reservedIaas.discountRate);

  const sweep: MixedPlanOption[] = [];

  for (let r = 0; r <= peakRequiredInstances; r++) {
    const reservedMonthlyCost = round2(r * reservedRatePerInstanceMonth);
    const dailyBurstInstanceHours = activeInstances.reduce(
      (sum, active) => sum + Math.max(0, active - r),
      0
    );
    const onDemandBurstMonthlyCost = round2(
      dailyBurstInstanceHours * daysPerMonth * hourlyRate
    );
    const totalComputeCost = round2(
      reservedMonthlyCost + onDemandBurstMonthlyCost
    );

    sweep.push({
      reservedInstances: r,
      reservedMonthlyCost,
      onDemandBurstMonthlyCost,
      totalComputeCost,
      totalMonthlyCost: round2(totalComputeCost + storageCost + transferCost),
    });
  }

  let best = sweep[0];
  for (const candidate of sweep) {
    if (candidate.totalComputeCost < best.totalComputeCost) {
      best = candidate;
    }
  }

  return {
    tier,
    tierName,
    optimalReservedInstances: best.reservedInstances,
    maxOnDemandBurstInstances: Math.max(
      0,
      peakRequiredInstances - best.reservedInstances
    ),
    peakRequiredInstances,
    reservedComputeCost: best.reservedMonthlyCost,
    onDemandBurstComputeCost: best.onDemandBurstMonthlyCost,
    totalComputeCost: best.totalComputeCost,
    storageCost,
    transferCost,
    totalMonthlyCost: best.totalMonthlyCost,
    savingsVsOnDemand: round2(onDemandComputeCost - best.totalComputeCost),
    savingsVsReserved: round2(reservedComputeCost - best.totalComputeCost),
    sweep,
  };
}

export function calculateCosts(input: WorkloadInput) {
  const selectedTier: IaasTierKey = input.iaasTier ?? "small";
  const storageCost = round2(
    input.storageGb * ABES_CLOUD_RATE_CARD.storage.monthlyPerGbRate
  );
  const transferCost = round2(
    input.dataTransferGb * ABES_CLOUD_RATE_CARD.dataTransfer.perGbRate
  );

  const tierKeys: IaasTierKey[] = ["small", "medium", "large"];
  const tierSimulations = new Map<
    IaasTierKey,
    ReturnType<typeof simulateAutoScaling>
  >();
  const tierMixedPlans = new Map<IaasTierKey, MixedPlanAnalysis>();
  const iaasTierComparisons: IaasTierComparison[] = [];

  for (const tierKey of tierKeys) {
    const tierCfg = ABES_CLOUD_RATE_CARD.iaasTiers[tierKey];
    const sim = simulateAutoScaling(
      input.trafficCurve,
      tierCfg.capacityRps,
      tierCfg.hourlyRate,
      tierKey,
      tierCfg.name
    );
    tierSimulations.set(tierKey, sim);

    const reservedCompute = round2(
      sim.peakRequiredInstances *
        ABES_CLOUD_RATE_CARD.reservedIaas.billedHoursPerMonth *
        tierCfg.hourlyRate *
        (1 - ABES_CLOUD_RATE_CARD.reservedIaas.discountRate)
    );

    const mixed = calculateMixedPlanForTier(
      sim.hourlySeries.map((h) => h.activeInstances),
      sim.peakRequiredInstances,
      tierCfg.hourlyRate,
      storageCost,
      transferCost,
      tierKey,
      tierCfg.name,
      sim.monthlyDynamicComputeCost,
      reservedCompute
    );
    tierMixedPlans.set(tierKey, mixed);

    iaasTierComparisons.push({
      tier: tierKey,
      name: tierCfg.name,
      hourlyRate: tierCfg.hourlyRate,
      capacityRps: tierCfg.capacityRps,
      onDemandComputeCost: sim.monthlyDynamicComputeCost,
      reservedComputeCost: reservedCompute,
      mixedComputeCost: mixed.totalComputeCost,
      peakRequiredInstances: sim.peakRequiredInstances,
      optimalReservedCount: mixed.optimalReservedInstances,
    });
  }

  const activeTierSim = tierSimulations.get(selectedTier)!;
  const activeTierCfg = ABES_CLOUD_RATE_CARD.iaasTiers[selectedTier];
  const activeMixedPlan = tierMixedPlans.get(selectedTier)!;

  const reservedIaasCompute = round2(
    activeTierSim.peakRequiredInstances *
      ABES_CLOUD_RATE_CARD.reservedIaas.billedHoursPerMonth *
      activeTierCfg.hourlyRate *
      (1 - ABES_CLOUD_RATE_CARD.reservedIaas.discountRate)
  );

  const onDemandIaas: CostOptionBreakdown = {
    key: "onDemandIaas",
    label: `On-Demand IaaS (${activeTierCfg.name})`,
    modelCategory: "IaaS",
    computeCost: activeTierSim.monthlyDynamicComputeCost,
    storageCost,
    transferCost,
    totalMonthlyCost: round2(
      activeTierSim.monthlyDynamicComputeCost + storageCost + transferCost
    ),
    instanceDetails: `${activeTierSim.dynamicInstanceHoursPerDay} inst-hrs/day × 30d @ ₹${activeTierCfg.hourlyRate}/hr`,
    notes: "Auto-scaled 24h × 30 days with 70% target utilisation & 1h scale-up delay.",
  };

  const reservedIaas: CostOptionBreakdown = {
    key: "reservedIaas",
    label: `Reserved IaaS (${activeTierCfg.name})`,
    modelCategory: "IaaS",
    computeCost: reservedIaasCompute,
    storageCost,
    transferCost,
    totalMonthlyCost: round2(reservedIaasCompute + storageCost + transferCost),
    instanceDetails: `${activeTierSim.peakRequiredInstances} peak inst × 720h @ ₹${round2(
      activeTierCfg.hourlyRate * 0.6
    )}/hr (40% off)`,
    notes: "Fixed peak capacity provisioned 720 hrs/month at 40% reserved discount.",
  };

  const mixedIaas: CostOptionBreakdown = {
    key: "mixedIaas",
    label: `Optimal Mixed IaaS (${activeTierCfg.name})`,
    modelCategory: "IaaS",
    computeCost: activeMixedPlan.totalComputeCost,
    storageCost,
    transferCost,
    totalMonthlyCost: activeMixedPlan.totalMonthlyCost,
    instanceDetails: `${activeMixedPlan.optimalReservedInstances} Reserved + up to ${activeMixedPlan.maxOnDemandBurstInstances} On-Demand burst`,
    notes: "Cheapest blend of 24/7 Reserved baseline and hourly On-Demand burst.",
  };

  const paasSim = simulateAutoScaling(
    input.trafficCurve,
    ABES_CLOUD_RATE_CARD.paas.capacityRps,
    ABES_CLOUD_RATE_CARD.paas.hourlyRate,
    selectedTier,
    ABES_CLOUD_RATE_CARD.paas.name
  );

  const paas: CostOptionBreakdown = {
    key: "paas",
    label: "PaaS (Managed Auto-Scale)",
    modelCategory: "PaaS",
    computeCost: paasSim.monthlyDynamicComputeCost,
    storageCost,
    transferCost,
    totalMonthlyCost: round2(
      paasSim.monthlyDynamicComputeCost + storageCost + transferCost
    ),
    instanceDetails: `${paasSim.dynamicInstanceHoursPerDay} inst-hrs/day × 30d @ ₹${ABES_CLOUD_RATE_CARD.paas.hourlyRate}/hr (${ABES_CLOUD_RATE_CARD.paas.capacityRps} req/s)`,
    notes: "Managed runtime & orchestration; zero OS patching.",
  };

  const saasCompute = round2(
    input.users * ABES_CLOUD_RATE_CARD.saas.monthlyPerUserRate
  );
  const saas: CostOptionBreakdown = {
    key: "saas",
    label: "SaaS (Per-User Turnkey)",
    modelCategory: "SaaS",
    computeCost: saasCompute,
    storageCost: 0,
    transferCost: 0,
    totalMonthlyCost: saasCompute,
    instanceDetails: `${input.users.toLocaleString("en-IN")} users × ₹${ABES_CLOUD_RATE_CARD.saas.monthlyPerUserRate}/user/mo`,
    notes: "Storage & data transfer included in per-user subscription.",
  };

  const onPremiseCompute = round2(
    ABES_CLOUD_RATE_CARD.onPremise.capexHardware /
      ABES_CLOUD_RATE_CARD.onPremise.amortizationMonths +
      ABES_CLOUD_RATE_CARD.onPremise.monthlyOpex
  );
  const onPremise: CostOptionBreakdown = {
    key: "onPremise",
    label: "On-Premise (Campus Server)",
    modelCategory: "On-Premise",
    computeCost: onPremiseCompute,
    storageCost: 0,
    transferCost: 0,
    totalMonthlyCost: onPremiseCompute,
    instanceDetails: "₹2,40,000 / 36 mo + ₹3,000/mo OpEx",
    notes: "Amortized hardware CapEx + campus operations; local SAN & LAN.",
  };

  const primaryFive: CostOptionBreakdown[] = [
    onDemandIaas,
    reservedIaas,
    paas,
    saas,
    onPremise,
  ];
  const allOptions: CostOptionBreakdown[] = [
    onDemandIaas,
    reservedIaas,
    mixedIaas,
    paas,
    saas,
    onPremise,
  ];

  let cheapest = primaryFive[0];
  for (const option of allOptions) {
    if (option.totalMonthlyCost < cheapest.totalMonthlyCost) {
      cheapest = option;
    }
  }

  return {
    autoScaling: activeTierSim,
    mixedPlan: activeMixedPlan,
    costs: {
      onDemandIaas,
      reservedIaas,
      paas,
      saas,
      onPremise,
      mixedIaas,
      allOptions,
      iaasTierComparisons,
      cheapestOptionKey: cheapest.key,
    },
  };
}

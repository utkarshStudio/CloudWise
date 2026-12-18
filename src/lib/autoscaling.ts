import {
  ABES_CLOUD_RATE_CARD,
  AUTO_SCALING_CONFIG,
  type IaasTierKey,
} from "@/config/cloudwise";
import type { AutoScalingHourPoint, AutoScalingSimulation } from "./types";

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatHourLabel(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

/**
 * Simulates 24-hour auto-scaling with 70% target utilisation, minimum 1 instance,
 * and a 1-hour scale-up delay. Runs two passes so midnight wrap-around is steady-state.
 */
export function simulateAutoScaling(
  trafficCurve: number[],
  instanceCapacityRps: number,
  hourlyRate: number,
  tier: IaasTierKey,
  tierName: string
): AutoScalingSimulation {
  const { targetUtilisation, minInstances, scaleUpDelayHours, hoursInDay } =
    AUTO_SCALING_CONFIG;
  const { daysPerMonth } = ABES_CLOUD_RATE_CARD;

  const effectiveCapacityPerInstance = instanceCapacityRps * targetUtilisation;

  const requiredInstances = trafficCurve.map((traffic) =>
    Math.max(minInstances, Math.ceil(traffic / effectiveCapacityPerInstance))
  );

  // Two-pass periodic simulation for 1-hour scale-up delay.
  // Scale-down is immediate when demand drops; scale-up waits 1 hour.
  const activeInstances = new Array<number>(hoursInDay).fill(minInstances);

  let prevActive: number = minInstances;
  let prevRequired: number = minInstances;

  for (let pass = 0; pass < 2; pass++) {
    for (let h = 0; h < hoursInDay; h++) {
      const readyCapacity = Math.max(prevActive, prevRequired);
      const desired = requiredInstances[h];
      const active = desired > readyCapacity ? readyCapacity : desired;

      activeInstances[h] = Math.max(minInstances, active);
      prevActive = activeInstances[h];
      prevRequired = desired;
    }
  }

  const peakRequiredInstances = Math.max(minInstances, ...requiredInstances);
  const peakTrafficRps = Math.max(...trafficCurve);
  const avgTrafficRps = round2(
    trafficCurve.reduce((sum, val) => sum + val, 0) / hoursInDay
  );

  const hourlySeries: AutoScalingHourPoint[] = trafficCurve.map((trafficRps, h) => {
    const req = requiredInstances[h];
    const active = activeInstances[h];
    const capacityRps = active * instanceCapacityRps;
    const targetCapacityRps = round2(capacityRps * targetUtilisation);
    const actualUtilisationPct =
      capacityRps > 0 ? round2((trafficRps / capacityRps) * 100) : 0;
    const slaBreach = active < req;
    const severeOverload = trafficRps > capacityRps;
    const deficitRps = slaBreach
      ? round2(Math.max(0, trafficRps - targetCapacityRps))
      : 0;

    return {
      hour: h,
      hourLabel: formatHourLabel(h),
      trafficRps: round2(trafficRps),
      requiredInstances: req,
      activeInstances: active,
      fixedPeakInstances: peakRequiredInstances,
      capacityRps,
      targetCapacityRps,
      actualUtilisationPct,
      slaBreach,
      severeOverload,
      deficitRps,
      hourlyDynamicCost: round2(active * hourlyRate),
      hourlyFixedCost: round2(peakRequiredInstances * hourlyRate),
    };
  });

  const dynamicInstanceHoursPerDay = activeInstances.reduce(
    (sum, count) => sum + count,
    0
  );
  const fixedPeakInstanceHoursPerDay = hoursInDay * peakRequiredInstances;

  const monthlyDynamicComputeCost = round2(
    dynamicInstanceHoursPerDay * daysPerMonth * hourlyRate
  );
  const monthlyFixedPeakComputeCost = round2(
    fixedPeakInstanceHoursPerDay * daysPerMonth * hourlyRate
  );
  const monthlySavings = round2(
    monthlyFixedPeakComputeCost - monthlyDynamicComputeCost
  );

  const overProvisioningWastePct =
    fixedPeakInstanceHoursPerDay > 0
      ? round2(
          ((fixedPeakInstanceHoursPerDay - dynamicInstanceHoursPerDay) /
            fixedPeakInstanceHoursPerDay) *
            100
        )
      : 0;

  const slaBreachHours = hourlySeries.filter((point) => point.slaBreach);

  return {
    tier,
    tierName,
    instanceCapacityRps,
    hourlyRate,
    targetUtilisationPct: Math.round(targetUtilisation * 100),
    minInstances,
    scaleUpDelayHours,
    peakTrafficRps: round2(peakTrafficRps),
    avgTrafficRps,
    peakRequiredInstances,
    dynamicInstanceHoursPerDay,
    fixedPeakInstanceHoursPerDay,
    monthlyDynamicComputeCost,
    monthlyFixedPeakComputeCost,
    monthlySavings,
    overProvisioningWastePct,
    slaBreachCount: slaBreachHours.length,
    slaBreachHours,
    hourlySeries,
  };
}

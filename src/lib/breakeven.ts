import { ABES_CLOUD_RATE_CARD, BREAK_EVEN_CONFIG } from "@/config/cloudwise";
import { round2 } from "./autoscaling";
import type { BreakEvenAnalysis, BreakEvenPoint, CostOptionBreakdown } from "./types";

function findBreakEvenMonth(
  cloudMonthlyCost: number,
  capex: number,
  monthlyOpex: number,
  horizonMonths: number
): number | null {
  for (let m = 1; m <= horizonMonths; m++) {
    const onPremCum = capex + monthlyOpex * m;
    const cloudCum = cloudMonthlyCost * m;
    if (onPremCum <= cloudCum) {
      return m;
    }
  }
  return null;
}

export function calculateBreakEven(
  costs: {
    onDemandIaas: CostOptionBreakdown;
    reservedIaas: CostOptionBreakdown;
    mixedIaas: CostOptionBreakdown;
    paas: CostOptionBreakdown;
  },
  recommendedMonthlyCost: number
): BreakEvenAnalysis {
  const { horizonMonths } = BREAK_EVEN_CONFIG;
  const { capexHardware, monthlyOpex } = ABES_CLOUD_RATE_CARD.onPremise;

  const series: BreakEvenPoint[] = [];
  for (let month = 1; month <= horizonMonths; month++) {
    series.push({
      month,
      onDemandIaasCumulative: round2(costs.onDemandIaas.totalMonthlyCost * month),
      reservedIaasCumulative: round2(costs.reservedIaas.totalMonthlyCost * month),
      mixedIaasCumulative: round2(costs.mixedIaas.totalMonthlyCost * month),
      paasCumulative: round2(costs.paas.totalMonthlyCost * month),
      onPremiseCumulative: round2(capexHardware + monthlyOpex * month),
    });
  }

  return {
    horizonMonths,
    onPremiseUpfrontCapex: capexHardware,
    onPremiseMonthlyOpex: monthlyOpex,
    breakEvenVsRecommendedMonth: findBreakEvenMonth(
      recommendedMonthlyCost,
      capexHardware,
      monthlyOpex,
      horizonMonths
    ),
    breakEvenVsOnDemandMonth: findBreakEvenMonth(
      costs.onDemandIaas.totalMonthlyCost,
      capexHardware,
      monthlyOpex,
      horizonMonths
    ),
    breakEvenVsPaaSMonth: findBreakEvenMonth(
      costs.paas.totalMonthlyCost,
      capexHardware,
      monthlyOpex,
      horizonMonths
    ),
    series,
  };
}

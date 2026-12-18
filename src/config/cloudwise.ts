/**
 * Centralized CloudWise system configuration and ABES Cloud rate card.
 * All pricing, auto-scaling constants, and recommendation thresholds live here.
 */

export const ABES_CLOUD_RATE_CARD = {
  currency: "INR",
  currencySymbol: "₹",
  hoursPerMonth: 720, // 30 days * 24 hours
  daysPerMonth: 30,

  iaasTiers: {
    small: {
      id: "small" as const,
      name: "IaaS Small",
      hourlyRate: 4, // ₹4/hour
      capacityRps: 100, // 100 req/s
    },
    medium: {
      id: "medium" as const,
      name: "IaaS Medium",
      hourlyRate: 8, // ₹8/hour
      capacityRps: 200, // 200 req/s
    },
    large: {
      id: "large" as const,
      name: "IaaS Large",
      hourlyRate: 16, // ₹16/hour
      capacityRps: 400, // 400 req/s
    },
  },

  reservedIaas: {
    discountRate: 0.4, // 40% discount
    billedHoursPerMonth: 720,
  },

  paas: {
    name: "PaaS",
    hourlyRate: 6, // ₹6/hour per instance
    capacityRps: 150, // 150 req/s
  },

  saas: {
    name: "SaaS",
    monthlyPerUserRate: 150, // ₹150/user/month
  },

  onPremise: {
    name: "On-Premise",
    capexHardware: 240000, // ₹2,40,000 upfront hardware
    amortizationMonths: 36, // / 36 months
    monthlyOpex: 3000, // + ₹3,000/month
  },

  storage: {
    monthlyPerGbRate: 2, // ₹2/GB/month
  },

  dataTransfer: {
    perGbRate: 5, // ₹5/GB
  },
} as const;

export const AUTO_SCALING_CONFIG = {
  targetUtilisation: 0.7, // 70%
  minInstances: 1,
  scaleUpDelayHours: 1, // 1 hour scale-up delay
  hoursInDay: 24,
} as const;

export const RECOMMENDATION_THRESHOLDS = {
  /** Peak-to-average req/s ratio above which workload is considered bursty */
  burstyPeakToAvgRatio: 1.8,
  /** Moderate variability ratio used for private vs hybrid split */
  campusBurstRatio: 1.8,
  /** Peak RPS threshold above which campus burst workloads benefit from Hybrid cloud burst */
  hybridBurstPeakRps: 250,
  /** SaaS cost competitiveness multiplier compared to PaaS for light workloads */
  saasCostAdvantageRatio: 0.9,
  /** Max peak req/s for SaaS primary fit without heavy custom API traffic */
  saasMaxPeakRps: 150,
  /** Community cloud user cohort bounds when campus residency is not strict */
  communityMinUsers: 250,
  communityMinStorageGb: 200,
  communityMaxBurstRatio: 1.6,
} as const;

export const BREAK_EVEN_CONFIG = {
  horizonMonths: 36,
} as const;

export type IaasTierKey = keyof typeof ABES_CLOUD_RATE_CARD.iaasTiers;

export interface WorkloadPreset {
  id: string;
  name: string;
  description: string;
  input: {
    users: number;
    trafficCurve: number[];
    storageGb: number;
    dataTransferGb: number;
    osControlRequired: boolean;
    dataMustRemainOnCampus: boolean;
    iaasTier: IaasTierKey;
  };
}

export const WORKLOAD_PRESETS: WorkloadPreset[] = [
  {
    id: "campus-lms",
    name: "ABES Campus LMS",
    description: "Predictable daytime academic portal with campus data residency.",
    input: {
      users: 1200,
      trafficCurve: [
        15, 10, 8, 8, 12, 25, 60, 110, 180, 220, 240, 230, 190, 210, 235, 210,
        165, 120, 95, 75, 55, 40, 25, 18,
      ],
      storageGb: 500,
      dataTransferGb: 300,
      osControlRequired: false,
      dataMustRemainOnCampus: true,
      iaasTier: "small",
    },
  },
  {
    id: "exam-burst",
    name: "Exam Result Burst",
    description: "Extreme 10 AM & 4 PM traffic spikes with campus data compliance.",
    input: {
      users: 3500,
      trafficCurve: [
        20, 15, 12, 12, 15, 30, 85, 140, 220, 480, 520, 310, 190, 160, 210, 460,
        390, 210, 130, 90, 65, 45, 30, 22,
      ],
      storageGb: 800,
      dataTransferGb: 1200,
      osControlRequired: false,
      dataMustRemainOnCampus: true,
      iaasTier: "medium",
    },
  },
  {
    id: "saas-collab",
    name: "Faculty Collaboration Suite",
    description: "Small team, steady low RPS, zero OS customization required.",
    input: {
      users: 25,
      trafficCurve: [
        5, 4, 3, 3, 4, 8, 18, 35, 55, 65, 70, 68, 50, 60, 68, 62, 48, 35, 22,
        15, 10, 8, 6, 5,
      ],
      storageGb: 120,
      dataTransferGb: 80,
      osControlRequired: false,
      dataMustRemainOnCampus: false,
      iaasTier: "small",
    },
  },
  {
    id: "custom-kernel-lab",
    name: "Kernel & Container Lab",
    description: "Requires root OS control, eBPF modules, and elastic public scale.",
    input: {
      users: 400,
      trafficCurve: [
        30, 25, 20, 20, 25, 40, 90, 160, 260, 340, 380, 350, 290, 320, 360, 330,
        280, 220, 170, 140, 100, 75, 50, 35,
      ],
      storageGb: 1000,
      dataTransferGb: 900,
      osControlRequired: true,
      dataMustRemainOnCampus: false,
      iaasTier: "medium",
    },
  },
  {
    id: "research-community",
    name: "Inter-College Research Grid",
    description: "Steady high-storage institutional portal shared across departments.",
    input: {
      users: 600,
      trafficCurve: [
        80, 78, 75, 75, 80, 90, 105, 120, 135, 145, 150, 145, 140, 142, 148,
        140, 130, 120, 110, 100, 95, 90, 85, 82,
      ],
      storageGb: 2000,
      dataTransferGb: 650,
      osControlRequired: false,
      dataMustRemainOnCampus: false,
      iaasTier: "small",
    },
  },
];

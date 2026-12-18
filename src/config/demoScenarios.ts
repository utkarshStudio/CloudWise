import { WORKLOAD_PRESETS } from "@/config/cloudwise";
import { estimateWorkload } from "@/lib/estimate";
import type { EstimationResult, WorkloadInput } from "@/lib/types";

export interface DemoScenarioDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  workload: WorkloadInput;
}

export interface EvaluatedDemoScenario extends DemoScenarioDefinition {
  estimation: EstimationResult;
}

const byPreset = (id: string): WorkloadInput => {
  const found = WORKLOAD_PRESETS.find((preset) => preset.id === id);
  return found ? found.input : WORKLOAD_PRESETS[0].input;
};

export const DEMO_SCENARIOS: DemoScenarioDefinition[] = [
  {
    id: "demo-abes-campus-lms",
    name: "ABES Campus LMS",
    category: "Academic Portal",
    description:
      "Predictable daytime academic portal with campus data residency for courseware, attendance, and assignments.",
    workload: byPreset("campus-lms"),
  },
  {
    id: "demo-exam-result-burst",
    name: "Exam Result Burst",
    category: "High-Burst Event",
    description:
      "Extreme 10 AM & 4 PM traffic spikes during semester exam result publication under campus residency rules.",
    workload: byPreset("exam-burst"),
  },
  {
    id: "demo-faculty-collab-suite",
    name: "Faculty Collaboration Suite",
    category: "Team Productivity",
    description:
      "Small 25-user team with steady low traffic and zero custom OS dependency—ideal turnkey SaaS fit.",
    workload: byPreset("saas-collab"),
  },
  {
    id: "demo-kernel-container-lab",
    name: "Kernel & Container Lab",
    category: "Compute & Systems",
    description:
      "Requires root OS control, custom eBPF kernel modules, and elastic public cloud scaling.",
    workload: byPreset("custom-kernel-lab"),
  },
  {
    id: "demo-inter-college-research-grid",
    name: "Inter-College Research Grid",
    category: "Research Infrastructure",
    description:
      "Steady high-storage institutional portal shared across academic departments with predictable throughput.",
    workload: byPreset("research-community"),
  },
  {
    id: "demo-ecommerce-startup",
    name: "E-commerce Startup",
    category: "Retail & Commerce",
    description:
      "Variable retail storefront modeling flash sales, checkout bursts, and weekend shopping peaks.",
    workload: {
      users: 5000,
      trafficCurve: [
        35, 25, 20, 20, 25, 45, 80, 130, 190, 260, 340, 390, 350, 310, 330, 370,
        410, 440, 420, 360, 280, 190, 110, 60,
      ],
      storageGb: 350,
      dataTransferGb: 1500,
      osControlRequired: false,
      dataMustRemainOnCampus: false,
      iaasTier: "medium",
    },
  },
  {
    id: "demo-ai-research-lab",
    name: "AI Research Lab",
    category: "AI / ML Compute",
    description:
      "High sustained computational demand requiring OS-level GPU/CUDA runtime control and campus dataset residency.",
    workload: {
      users: 300,
      trafficCurve: [
        140, 135, 130, 130, 145, 160, 190, 230, 270, 310, 330, 340, 315, 325,
        335, 320, 290, 260, 230, 210, 190, 175, 160, 150,
      ],
      storageGb: 1000,
      dataTransferGb: 800,
      osControlRequired: true,
      dataMustRemainOnCampus: true,
      iaasTier: "large",
    },
  },
  {
    id: "demo-food-delivery-platform",
    name: "Food Delivery Platform",
    category: "On-Demand Consumer",
    description:
      "Highly variable consumer traffic with sharp lunch and evening dinner peaks requiring custom routing daemons.",
    workload: {
      users: 10000,
      trafficCurve: [
        45, 25, 18, 15, 18, 25, 40, 70, 110, 140, 190, 320, 390, 260, 140, 120,
        165, 280, 490, 620, 580, 410, 210, 95,
      ],
      storageGb: 500,
      dataTransferGb: 2000,
      osControlRequired: true,
      dataMustRemainOnCampus: false,
      iaasTier: "medium",
    },
  },
];

export function getEvaluatedDemoScenarios(): EvaluatedDemoScenario[] {
  return DEMO_SCENARIOS.map((demo) => ({
    ...demo,
    estimation: estimateWorkload(demo.workload),
  }));
}

export function getDemoScenarioById(id: string): EvaluatedDemoScenario | null {
  const found = DEMO_SCENARIOS.find((demo) => demo.id === id);
  if (!found) return null;
  return {
    ...found,
    estimation: estimateWorkload(found.workload),
  };
}

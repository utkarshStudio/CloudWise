# CloudWise — Intelligent Cloud Cost & Architecture Advisor

## 1. Project overview
- **Project Name:** CloudWise — Intelligent Cloud Cost & Architecture Advisor
- **Name & Roll Number:** [Your Name] ([University Roll Number])
- **Problem Chosen:** Problem 2 — CloudWise (Fundamental Cloud Computing 25VA302, Cloud Hackathon 2026)
- **Summary (15 words):** Advises cloud service/deployment models, compares ABES costs, simulates auto-scaling, and saves scenarios.

---

## 2. System parameters
All mandatory simulation and pricing parameters from Page 1 are centralized in a single config file: [`src/config/cloudwise.ts`](src/config/cloudwise.ts).

| Parameter | Value | Config Key (`src/config/cloudwise.ts`) |
|---|---|---|
| Target utilisation | `70%` per instance (`0.7`) | `AUTO_SCALING_CONFIG.targetUtilisation` |
| Minimum instances | `1` at every hour | `AUTO_SCALING_CONFIG.minInstances` |
| Scale-up delay | `1 hour` (new instances serve traffic from the next hour) | `AUTO_SCALING_CONFIG.scaleUpDelayHours` |
| Scaling formula | `ceil(requestsPerSecond / (instanceCapacity * 0.70))` (never below `1`) | `src/lib/autoscaling.ts` |
| IaaS VM Small | `₹4/hr`, `100 req/s` | `ABES_CLOUD_RATE_CARD.iaasTiers.small` |
| IaaS VM Medium | `₹8/hr`, `200 req/s` | `ABES_CLOUD_RATE_CARD.iaasTiers.medium` |
| IaaS VM Large | `₹16/hr`, `400 req/s` | `ABES_CLOUD_RATE_CARD.iaasTiers.large` |
| Reserved IaaS | `40%` discount, billed `720 hours/month` | `ABES_CLOUD_RATE_CARD.reservedDiscountRate` |
| PaaS App Instance | `₹6/hr`, `150 req/s` | `ABES_CLOUD_RATE_CARD.paas` |
| SaaS Subscription | `₹150/user/month` | `ABES_CLOUD_RATE_CARD.saas` |
| On-Premise Server | `₹2,40,000 / 36 + ₹3,000/month` | `ABES_CLOUD_RATE_CARD.onPremise` |
| Storage | `₹2/GB-month` | `ABES_CLOUD_RATE_CARD.storage` |
| Data Transfer Out | `₹5/GB` | `ABES_CLOUD_RATE_CARD.dataTransfer` |

---

## 3. Technical architecture

```
Browser (Next.js App Router + Recharts + Tailwind CSS)
   │
   ├──► GET /health                    ──► Readiness & Neon connectivity probe
   ├──► POST /api/estimate             ──► Zod validation + ABES cost, autoscaling, mixed & break-even engine
   └──► /api/scenarios & /scenarios/*  ──► Stateless Serverless API Routes
                                             │
                                             ▼
                                  Neon Serverless PostgreSQL
                                  (`scenarios` table via DATABASE_URL)
```

| Layer | Technology & Where It Runs | Cloud Service Model & Rationale |
|---|---|---|
| **Frontend (UI)** | Next.js 16 App Router (React 19, TypeScript, Tailwind CSS, Recharts) on Vercel | **PaaS** — Vercel builds, caches, and serves UI assets automatically without OS/VM patching. |
| **Backend (API)** | Next.js Serverless Route Handlers (`/api/estimate`, `/api/scenarios`, `/health`) on Vercel | **PaaS (Serverless Functions)** — Scales elastically per HTTP request for stateless cost and auto-scaling computation. |
| **Database** | Neon Serverless PostgreSQL (`@neondatabase/serverless`) in managed cloud | **PaaS (Managed DBaaS)** — Serverless Postgres with automatic schema creation (`db/schema.sql`) and scale-to-zero compute; zero server administration. |
| **Object Storage** | Not needed | **Stateless Architecture** — No persistent local or cloud object storage required. |

---

## 4. Proof of zero cost
- **Frontend & Serverless API Hosting:** Vercel Hobby (Free tier — ₹0).
- **Database:** Neon Free Tier (`1 GB` storage, `100` compute-hours, scale-to-zero — ₹0).
- **Source Control:** GitHub Free public repository (₹0).
- **Interactive Charts:** Client-side `Recharts` (₹0, no external paid APIs).
- **Confirmation:** No credit card or debit card was entered, and no paid or pay-as-you-go plan was started on any platform.

---

## 5. Scaling to 800 users
- **Traffic Impact:** If all 800 students open CloudWise simultaneously, UI bundle delivery (`PaaS` CDN/edge) and `POST /api/estimate` (stateless pure TypeScript math + Zod validation) scale horizontally across Vercel serverless invocations without shared memory contention.
- **What Fails First:** **Neon PostgreSQL cold-start / connection bursts** on `GET /api/scenarios` or concurrent `POST /api/scenarios` writes—specifically Neon's 5-minute scale-to-zero wake latency (~0.5–1.5s on the very first idle query) or Free-tier concurrent database connection limits if hundreds of writes arrive at the exact same millisecond.
- **How Elasticity Handles It:**
  1. `@neondatabase/serverless` executes parameterized queries over HTTP/WebSocket statelessly rather than holding idle TCP pool sockets.
  2. Vercel Serverless Functions spin up concurrent isolated instances dynamically for incoming requests with zero manual VM provisioning.
  3. Read-heavy estimation (`POST /api/estimate`) and Demo Scenarios require zero database round-trips, absorbing sudden 800-user bursts cleanly.

---

## 6. Setup and API

### Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure the environment variable:
   ```bash
   cp .env.example .env.local
   ```
   Variables defined in `.env.example`:
   - `DATABASE_URL` — Neon PostgreSQL connection string (used exclusively on the server in `src/lib/db.ts`).
3. Start the development server:
   ```bash
   npm run dev
   ```
   Schema initialization (`db/schema.sql`) executes automatically via `ensureScenariosTable()` on first database query.

### REST API Endpoints
- `GET /health` — Verifies service readiness (`status`, `service`, `problem`, `timestamp`, `database`).
- `POST /api/estimate` — Accepts JSON `{ users, trafficCurve[24], storageGb, dataTransferGb, osControlRequired, dataMustRemainOnCampus, iaasTier? }`; validates via Zod and returns `recommendation`, `costs`, `autoScaling`, `mixedPlan`, `breakEven`, and `workloadSummary`.
- `GET /api/scenarios` — Lists saved user workload scenarios persisted in Neon PostgreSQL.
- `POST /api/scenarios` — Saves a named scenario (`{ name, description?, workload }`) in Neon and returns `{ scenario, shareUrl }`.
- `GET /api/scenarios/[id]` — Retrieves a single saved scenario by UUID.
- `DELETE /api/scenarios/[id]` — Deletes a saved scenario by UUID.

---

## 7. Important links
- **Live Demo:** [Add Deployed Vercel URL]
- **Health Endpoint:** `[Add Deployed Vercel URL]/health`
- **GitHub Repository:** [Add Public GitHub Repository URL]
- **Demo Video (2–3 min):** [Add Unlisted YouTube / Google Drive Link]

---

## 8. Declaration
This submission represents individual project work built for Cloud Hackathon 2026 (Problem 2 — CloudWise). AI coding assistance tools were used during engineering and UI refinement, and all calculations, schemas, database queries, and components are understood and explainable in full.

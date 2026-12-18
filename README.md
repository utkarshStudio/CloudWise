# ☁️ CloudWise
### Intelligent Cloud Cost & Architecture Advisor

<p align="center">
  <b>Making smarter cloud decisions through cost intelligence, architecture recommendations, and auto-scaling simulation.</b>
</p>

<p align="center">
  <a href="https://cloudwise-wheat.vercel.app/">🌐 Live Demo</a> •
  <a href="https://github.com/utkarshStudio/CloudWise">💻 GitHub Repository</a> •
  <a href="https://cloudwise-wheat.vercel.app/health">💚 API Health</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-38B2AC?logo=tailwindcss" />
  <img src="https://img.shields.io/badge/Database-Neon_PostgreSQL-00E599?logo=postgresql" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel" />
</p>

---

## 1. Project Information

| Field | Details |
|---|---|
| Project Name | CloudWise – Intelligent Cloud Cost & Architecture Advisor |
| Student Name | Utkarsh Gupta |
| University Roll Number | 2500320101264 |
| College | ABES Engineering College, Ghaziabad |
| Course | Fundamental Cloud Computing (25VA302) |
| Academic Year | Second Year, CSE |
| Problem Chosen | Problem 2 – CloudWise |
| Hackathon | Cloud Hackathon 2026 |
| Submission Type | Individual Project |

### Problem Statement

**Problem 2 – CloudWise: Service-Model and Cost Advisor**

Develop an intelligent cloud advisory application that evaluates workload requirements, recommends appropriate cloud service and deployment models, compares infrastructure costs using the provided ABES Cloud Rate Card, and simulates 24-hour auto-scaling behaviour.

### Project Summary

CloudWise helps users make informed cloud adoption decisions by comparing IaaS, PaaS, SaaS, and on-premise solutions through workload analysis, cost estimation, deployment recommendations, and auto-scaling simulation.

---

## 2. Live Project Links

| Resource | Link |
|---|---|
| 🌐 Live Application | https://cloudwise-wheat.vercel.app/ |
| 💚 Health Endpoint | https://cloudwise-wheat.vercel.app/health |
| 💻 Public GitHub Repository | https://github.com/utkarshStudio/CloudWise |

---

## 3. Key Features

### ☁️ Cloud Service Model Recommendations
- Evaluates workload requirements.
- Recommends IaaS, PaaS, or SaaS.
- Compares cloud and on-premise deployment options.
- Provides explanations behind recommendations.

### 💰 Cloud Cost Intelligence
- Compares monthly infrastructure costs.
- Calculates IaaS, PaaS, SaaS, and on-premise expenses.
- Supports reserved and on-demand pricing.
- Calculates mixed infrastructure plans.
- Estimates break-even points and potential savings.

### 📈 24-Hour Auto-Scaling Simulator
- Simulates hourly traffic variations.
- Calculates required infrastructure instances.
- Applies a 70% target utilisation.
- Models one-hour scale-up delay.
- Identifies SLA breach hours.
- Compares fixed provisioning against dynamic scaling.

### 📊 Interactive Dashboard
- Workload input and analysis.
- Cost comparison visualisations.
- Recommendation cards.
- Infrastructure performance indicators.
- Interactive charts and analytics.

### 💾 Scenario Management
- Create custom workload scenarios.
- Save scenarios in PostgreSQL.
- Retrieve previously saved scenarios.
- Compare workload scenarios.
- Share scenario links.

---

## 4. Application Screenshots

Screenshots will be added here to demonstrate the actual deployed application.

### Main Dashboard

<!-- Add dashboard screenshot here -->
<p align="center">
<img width="1917" height="870" alt="image" src="https://github.com/user-attachments/assets/47b6f206-b5fa-4256-b7e2-6df8d5f6166f" />

</p>

### Cloud Cost Comparison

<!-- Add cost comparison screenshot here -->
<p align="center">
 <img width="1917" height="870" alt="image" src="https://github.com/user-attachments/assets/a5eddaf9-995e-4656-9884-63f1db7ae476" />


### How CloudWise Works
<!-- Add recommendation screenshot here -->
<p align="center">
<img width="1917" height="871" alt="image" src="https://github.com/user-attachments/assets/ff34cd31-3018-4c6b-be66-4da90398cf17" />


</p>

### Auto-Scaling Simulator

<!-- Add auto-scaling screenshot here -->
<p align="center">
<img width="1762" height="871" alt="image" src="https://github.com/user-attachments/assets/2ee7f3ed-519a-473d-b3a8-352cca4cf469" />


</p>

### Scenario Management

<!-- Add scenario management screenshot here -->
<p align="center">
  <img width="1912" height="872" alt="image" src="https://github.com/user-attachments/assets/6e09b3be-0b10-4c2e-b2bc-347b9284e1c5" />

</p>

---

## 5. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js 16 | Application framework |
| UI Library | React 19 | Component-based interface |
| Language | TypeScript | Type-safe development |
| Styling | Tailwind CSS | Responsive UI |
| Charts | Recharts | Interactive data visualisation |
| Validation | Zod | API input validation |
| Backend | Next.js Route Handlers | Serverless API endpoints |
| Database | Neon PostgreSQL | Persistent scenario storage |
| Database Driver | Neon Serverless | Database connectivity |
| Deployment | Vercel | Application hosting |
| Version Control | Git & GitHub | Source code management |

---
## 6. System Architecture

CloudWise uses a modern serverless architecture connecting the frontend, cloud intelligence engine, API layer, and managed PostgreSQL database.

### Architecture Diagram

```mermaid
flowchart TB
    USER(["👤 User / Browser"])

    subgraph VERCEL["☁️ Vercel — CloudWise Application"]
        direction TB

        subgraph FRONTEND["Frontend Layer"]
            UI["Next.js 16 · React 19"]
            STYLE["Tailwind CSS · Recharts"]
            DASH["Interactive Dashboard"]
        end

        subgraph BACKEND["Backend Layer — Serverless APIs"]
            API["Next.js Route Handlers"]
            VALID["Zod Input Validation"]
            EST["Cost Estimation Engine"]
            REC["Recommendation Engine"]
            SCALE["24-Hour Auto-Scaling Engine"]
            SCEN["Scenario Management API"]
            HEALTH["Health Check API"]
        end

        UI --> DASH
        STYLE --> DASH
        DASH --> API
        API --> VALID
        VALID --> EST
        VALID --> REC
        VALID --> SCALE
        VALID --> SCEN
        HEALTH --> DB
    end

    subgraph DATABASE["🗄️ Neon — Managed PostgreSQL"]
        DB[("Neon Serverless PostgreSQL")]
        TABLE["Scenarios Table"]
        DB --- TABLE
    end

    USER --> UI
    SCEN <--> DB

    classDef frontend fill:#172554,stroke:#3B82F6,color:#FFFFFF
    classDef backend fill:#312E81,stroke:#8B5CF6,color:#FFFFFF
    classDef database fill:#064E3B,stroke:#10B981,color:#FFFFFF
    classDef user fill:#18181B,stroke:#A1A1AA,color:#FFFFFF

    class UI,STYLE,DASH frontend
    class API,VALID,EST,REC,SCALE,SCEN,HEALTH backend
    class DB,TABLE database
    class USER user
```

### Architecture by Layer

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS, Recharts | User interface and interactive visualisations |
| Backend | Next.js Serverless Route Handlers | API processing and business logic |
| Validation | Zod | Request validation and data integrity |
| Intelligence Engine | TypeScript | Cost estimation, recommendations and auto-scaling |
| Database | Neon Serverless PostgreSQL | Persistent scenario storage |
| Deployment | Vercel Hobby | Frontend and serverless API hosting |

### Data Flow

1. **User Input:** Users submit workload requirements through the CloudWise dashboard.
2. **API Processing:** Serverless endpoints receive and validate requests using Zod.
3. **Cloud Intelligence:** The calculation engine evaluates costs, service models, deployment options and scaling requirements.
4. **Database Operations:** User-created scenarios are stored and retrieved from Neon PostgreSQL.
5. **Results:** Recommendations, cost comparisons and simulation results are displayed through interactive dashboard components.


**Note:** GitHub supports Mermaid natively, so the diagram will render visually instead of appearing as code.
### Architecture by Layer

| Layer | Implementation | Cloud Model |
|---|---|---|
| Frontend | Next.js deployed on Vercel | PaaS |
| Backend | Next.js Serverless Functions on Vercel | PaaS / FaaS |
| Database | Neon Serverless PostgreSQL | Managed DBaaS |
| Object Storage | Not required | Stateless architecture |
| Deployment | Vercel Hobby | Free hosting tier |
| Source Control | Public GitHub repository | Git hosting |

### Architecture Diagram

<!-- Add your final architecture diagram here -->
<p align="center">
  <img src="architecture/cloudwise-architecture.png" width="95%" alt="CloudWise System Architecture"/>
</p>

---

## 7. ABES Cloud Rate Card

All pricing and simulation parameters are centralized in:

`src/config/cloudwise.ts`

### IaaS Pricing

| Instance | Price | Capacity |
|---|---:|---:|
| Small VM | ₹4/hour | 100 req/s |
| Medium VM | ₹8/hour | 200 req/s |
| Large VM | ₹16/hour | 400 req/s |

### Other Cloud Services

| Service | Pricing |
|---|---:|
| Reserved IaaS | 40% discount |
| Reserved Billing | 720 hours/month |
| PaaS Instance | ₹6/hour |
| PaaS Capacity | 150 req/s |
| SaaS Subscription | ₹150/user/month |
| Storage | ₹2/GB-month |
| Data Transfer Out | ₹5/GB |
| On-Premise Server | ₹2,40,000 / 36 months |
| On-Premise Maintenance | ₹3,000/month |

---

## 8. Auto-Scaling Simulation Parameters

| Parameter | Value |
|---|---|
| Target Utilisation | 70% |
| Minimum Instances | 1 |
| Simulation Duration | 24 hours |
| Scale-Up Delay | 1 hour |
| Scaling Formula | ceil(requestsPerSecond / (instanceCapacity × 0.70)) |

The simulator evaluates hourly traffic, determines required instances, models scaling delays, and identifies potential SLA breaches.

The purpose is to demonstrate how dynamic resource allocation can reduce unnecessary infrastructure provisioning while maintaining workload capacity.

---

## 9. Application API

| Endpoint | Method | Description |
|---|---|---|
| `/health` | GET | Application readiness and database connectivity |
| `/api/estimate` | POST | Workload analysis and cost estimation |
| `/api/scenarios` | GET | Retrieve saved scenarios |
| `/api/scenarios` | POST | Create and save scenarios |
| `/api/scenarios/[id]` | GET | Retrieve a scenario |
| `/api/scenarios/[id]` | DELETE | Delete a scenario |

### Health Check

Live endpoint:

https://cloudwise-wheat.vercel.app/health

The hackathon submission requires the health response to include:

- `roll_no`
- `problem`
- `commit`

Verify the actual deployed response against these requirements.

---

## 10. Deployment Architecture

CloudWise is deployed using free-tier cloud services.

| Service | Platform | Purpose |
|---|---|---|
| Frontend Hosting | Vercel Hobby | Application deployment |
| Backend Hosting | Vercel Serverless | API execution |
| Database | Neon Free Tier | PostgreSQL storage |
| Source Code | GitHub Free | Public repository |

### Environment Variables

Create a `.env.local` file for local development.

```env
DATABASE_URL=your_neon_database_connection_string
```

**Security:** Never commit `.env.local` or expose database credentials in public files.

---

## 11. Local Development Setup

### Prerequisites

- Node.js
- npm
- Git
- Neon PostgreSQL database

### Clone Repository

```bash
git clone https://github.com/utkarshStudio/CloudWise.git

cd CloudWise
```

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create `.env.local` and add your Neon database connection string.

```env
DATABASE_URL=your_neon_database_connection_string
```

### Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### Production Build

```bash
npm run build
```

---

## 12. Scaling to 800 Concurrent Users

CloudWise uses a serverless architecture to handle variable request traffic.

**Frontend:** Vercel's CDN and edge delivery distribute static assets.

**Backend:** Serverless API functions can execute concurrently without requiring manually managed virtual machines.

**Database:** Neon PostgreSQL stores persistent user-created scenarios.

**Potential Bottleneck:** Database connection capacity and concurrent write traffic may become limiting factors during sudden bursts.

**Optimisation Approach:**
1. Keep estimation calculations independent of database operations.
2. Use parameterized database queries.
3. Avoid unnecessary database round-trips.
4. Use serverless-compatible database connectivity.
5. Monitor database usage and application performance.

This describes the intended scaling architecture; actual capacity depends on the selected free-tier limits and workload.

---

## 13. AI Tools and Development Assistance

AI-assisted tools were used during development for:

- Project planning and architecture guidance.
- UI component development and refinement.
- Debugging and error resolution.
- Code review and optimisation suggestions.
- Documentation assistance.

The implementation, calculations, database structure, API behaviour, and architecture are intended to remain explainable by the individual developer.

---

## 14. Hackathon Submission Checklist

| Deliverable | Status |
|---|---|
| Live Frontend Deployment | Deployed |
| Public GitHub Repository | Available |
| Health Endpoint | Verify required JSON fields |
| Architecture Diagram | Add final diagram |
| Demo Video (2–3 minutes) | Add link |
| Evaluator Test Login | Confirm whether required |
| AI Declaration | Documented |
| Individual Work Declaration | Confirm before submission |

---

## 15. Developer

**Utkarsh Gupta**

B.Tech – Computer Science & Engineering  
ABES Engineering College, Ghaziabad

University Roll Number: `2500320101264`

GitHub: [@utkarshStudio](https://github.com/utkarshStudio)

---

<p align="center">
  <b>CloudWise — Making Cloud Decisions Smarter.</b>
  <br/>
  Built for Cloud Hackathon 2026 | Problem 2
</p>

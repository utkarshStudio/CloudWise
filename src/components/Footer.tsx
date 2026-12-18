import Link from "next/link";
import { CloudWiseLogo } from "./Navbar";

export function Footer() {
  return (
    <footer
      className="border-t"
      style={{
        backgroundColor: "#080808",
        borderColor: "#292929",
        color: "#FFFFFF",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <CloudWiseLogo inverted />
              <span className="text-lg font-bold tracking-tight text-white">
                CloudWise<span style={{ color: "#8B5CF6" }}>.</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#999999]">
              Intelligent Cloud Cost &amp; Architecture Advisor. Transparent
              ABES Cloud rate-card calculations, auto-scaling SLA simulation,
              and Neon PostgreSQL scenario persistence.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Platform
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-[#999999]">
                <li>
                  <Link href="/" className="transition hover:text-white">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#workload-workspace"
                    className="transition hover:text-white"
                  >
                    Workload Analyser
                  </Link>
                </li>
                <li>
                  <Link href="/scenarios" className="transition hover:text-white">
                    Saved Scenarios
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="transition hover:text-white">
                    Compare Scenarios
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Architecture
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-[#999999]">
                <li>
                  <Link
                    href="/how-we-decide"
                    className="transition hover:text-white"
                  >
                    How We Decide
                  </Link>
                </li>
                <li>
                  <Link
                    href="/how-we-decide#rate-card"
                    className="transition hover:text-white"
                  >
                    ABES Rate Card
                  </Link>
                </li>
                <li>
                  <Link
                    href="/how-we-decide#autoscaling"
                    className="transition hover:text-white"
                  >
                    Auto-Scaling Math
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                REST API
              </h3>
              <ul className="mt-3 space-y-2.5 font-mono text-xs text-[#999999]">
                <li>
                  <a
                    href="/health"
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-white"
                  >
                    GET /health
                  </a>
                </li>
                <li>POST /api/estimate</li>
                <li>GET /api/scenarios</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-[#292929] pt-6 text-xs text-[#999999] sm:flex-row sm:items-center">
          <p>© 2026 CloudWise. Built for intelligent cloud infrastructure decisions.</p>
          <p>Next.js 16 · Recharts · Neon PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}

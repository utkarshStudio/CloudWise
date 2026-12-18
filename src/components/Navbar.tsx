"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/how-we-decide", label: "How We Decide" },
  { href: "/scenarios", label: "Saved Scenarios" },
  { href: "/compare", label: "Compare" },
];

export function CloudWiseLogo({ inverted = true }: { inverted?: boolean }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="32"
        height="32"
        rx="8"
        fill={inverted ? "#FFFFFF" : "#111111"}
      />
      <path
        d="M10.8 20.8H21.2C23.3 20.8 24.8 19.3 24.8 17.3C24.8 15.5 23.6 14 21.8 13.7C21.3 11.2 19 9.4 16.3 9.4C13.2 9.4 10.7 11.8 10.6 14.9C8.7 15.2 7.4 16.8 7.4 18.5C7.4 19.9 8.8 20.8 10.8 20.8Z"
        stroke={inverted ? "#111111" : "#FFFFFF"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16.2" cy="16" r="1.7" fill="#8B5CF6" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#292929] backdrop-blur-md"
      style={{ backgroundColor: "rgba(8, 8, 8, 0.9)" }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[1px] hover:scale-[1.03] hover:bg-white/[0.05] active:scale-[0.98]"
        >
          <span className="rounded-lg transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ring-2 group-hover:ring-[#8B5CF6]/45">
            <CloudWiseLogo inverted />
          </span>
          <span className="text-lg font-bold tracking-tight text-white transition-colors duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#F4F0FF]">
            CloudWise<span style={{ color: "#8B5CF6" }}>.</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 md:flex"
        >
          {NAV_ITEMS.map(({ href, label }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className="group relative rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[1px] hover:bg-white/[0.06] hover:text-white active:scale-[0.98]"
                style={{ color: active ? "#FFFFFF" : "#A1A1AA" }}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-3 -bottom-[11px] h-[2px] origin-center rounded-full bg-[#8B5CF6] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/#workload-workspace"
            className="cw-btn-primary hidden rounded-lg px-4 py-2 text-xs font-semibold sm:inline-flex"
          >
            Analyse Workload
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#292929] bg-[#111111] text-white md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#292929] bg-[#080808] px-4 py-3 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ href, label }) => {
              const active =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium"
                  style={{
                    color: active ? "#FFFFFF" : "#999999",
                    backgroundColor: active ? "#111111" : "transparent",
                  }}
                >
                  <span>{label}</span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "#8B5CF6" }}
                    />
                  )}
                </Link>
              );
            })}
            <Link
              href="/#workload-workspace"
              onClick={() => setMobileOpen(false)}
              className="cw-btn-primary mt-2 flex items-center justify-center rounded-lg px-4 py-2.5 text-xs font-semibold"
            >
              Analyse Your Workload
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

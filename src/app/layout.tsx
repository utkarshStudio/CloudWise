import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudWise — Intelligent Cloud Cost & Architecture Advisor",
  description:
    "Make smarter cloud decisions. Compare IaaS, PaaS, SaaS, and On-Premise TCO, simulate 24-hour auto-scaling, and optimize cloud architecture.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans selection:bg-violet-500/30">
        <ToastProvider>
          <Suspense
            fallback={
              <header
                className="h-[65px] border-b border-[#292929]"
                style={{ backgroundColor: "#080808" }}
              />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}

"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const emptySubscribe = () => () => {};

export function ChartWrapper({
  children,
  heightClass = "h-72",
}: {
  children: ReactNode;
  heightClass?: string;
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div
        className={`${heightClass} w-full animate-pulse rounded-xl bg-slate-900/60 border border-slate-800/60`}
      />
    );
  }

  return <div className={`${heightClass} w-full min-w-0`}>{children}</div>;
}

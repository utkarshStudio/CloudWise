"use client";

import { useRef, useState, type ReactNode } from "react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  hoverScale?: number;
  hoverLiftPx?: number;
  onHoverChange?: (hovered: boolean) => void;
}

/**
 * Subtle pointer-tracking 3D perspective card.
 * Respects prefers-reduced-motion, coarse pointers, and narrow mobile viewports.
 */
export function TiltCard({
  children,
  className = "",
  style,
  disabled = false,
  hoverScale = 1,
  hoverLiftPx = -4,
  onHoverChange,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0) scale(1)"
  );

  function canAnimatePointer(): boolean {
    if (disabled || typeof window === "undefined") return false;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 768
    ) {
      return false;
    }
    return true;
  }

  function handleMouseEnter() {
    onHoverChange?.(true);
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!canAnimatePointer()) return;

    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const isTablet = window.innerWidth < 1024;
    const maxTilt = isTablet ? 2.5 : 4.5;
    const lift = isTablet ? Math.round(hoverLiftPx * 0.6) : hoverLiftPx;
    const scale = isTablet ? 1 + (hoverScale - 1) * 0.6 : hoverScale;

    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * maxTilt;
    const rotateX = (0.5 - y) * maxTilt;

    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
        2
      )}deg) translate3d(0, ${lift}px, 0) scale(${scale})`
    );
  }

  function handleMouseLeave() {
    onHoverChange?.(false);
    setTransform(
      "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0) scale(1)"
    );
  }

  return (
    <div
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition:
          "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
        ...style,
      }}
      className={className}
    >
      {children}
    </div>
  );
}

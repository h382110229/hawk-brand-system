"use client";

import { useEffect, useRef } from "react";

export interface UsePointerTrackOptions {
  /** Disable pointer tracking explicitly */
  disabled?: boolean;
}

/**
 * Returns true only when the environment supports fine hover pointers
 * and the user has not requested reduced motion.
 */
export function canEnablePointerTrack(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    return false;
  }

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return finePointer;
}

/**
 * 60fps rAF-throttled pointer tracker that writes `--pointer-x`, `--pointer-y`,
 * and `data-pointer-active="true"` onto the target element.
 * Attaches zero listeners on touch devices or when reduced motion is enabled.
 */
export function usePointerTrack<T extends HTMLElement>(
  options: UsePointerTrackOptions = {}
) {
  const { disabled = false } = options;
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled || !canEnablePointerTrack()) {
      return;
    }

    let rafId: number | null = null;
    let latestX = 0;
    let latestY = 0;

    const flush = () => {
      rafId = null;
      el.style.setProperty("--pointer-x", `${latestX}px`);
      el.style.setProperty("--pointer-y", `${latestY}px`);
      el.setAttribute("data-pointer-active", "true");
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }

      const rect = el.getBoundingClientRect();
      latestX = Math.round(event.clientX - rect.left);
      latestY = Math.round(event.clientY - rect.top);

      if (rafId === null) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const handlePointerLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      el.removeAttribute("data-pointer-active");
      el.style.removeProperty("--pointer-x");
      el.style.removeProperty("--pointer-y");
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      el.removeAttribute("data-pointer-active");
      el.style.removeProperty("--pointer-x");
      el.style.removeProperty("--pointer-y");
    };
  }, [disabled]);

  return ref;
}

"use client";

import { useEffect, useState, type RefObject } from "react";

export interface PlinkoBoardMetrics {
  width: number;
  height: number;
  scale: number;
}

const REF_WIDTH = 320;
const REF_HEIGHT = 280;

function computeScale(width: number, height: number): number {
  if (width <= 0 || height <= 0) {
    return 1;
  }

  const widthScale = width / REF_WIDTH;
  const heightScale = height / REF_HEIGHT;
  return Math.min(Math.max(Math.min(widthScale, heightScale), 0.9), 1.85);
}

export function usePlinkoBoardMetrics(
  ref: RefObject<HTMLElement | null>,
): PlinkoBoardMetrics {
  const [metrics, setMetrics] = useState<PlinkoBoardMetrics>({
    width: 0,
    height: 0,
    scale: 1,
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const update = () => {
      const { width, height } = element.getBoundingClientRect();
      setMetrics({
        width,
        height,
        scale: computeScale(width, height),
      });
    };

    update();

    const observer = new ResizeObserver(() => update());
    observer.observe(element);
    window.addEventListener("resize", update);
    window.addEventListener("Fastwin:layout-settle", update);
    window.addEventListener("orientationchange", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("Fastwin:layout-settle", update);
      window.removeEventListener("orientationchange", update);
    };
  }, [ref]);

  return metrics;
}

"use client";

import { useInView, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface NumberTickerProps {
  value: number;
  className?: string;
  decimalPlaces?: number;
  suffix?: string;
  prefix?: string;
}

export function NumberTicker({ value, className, decimalPlaces = 0, suffix = "", prefix = "" }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { damping: 60, stiffness: 90 });
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  useEffect(() => {
    if (isInView) motionValue.set(value);
  }, [motionValue, isInView, value]);

  useEffect(
    () =>
      springValue.on("change", (latest) => {
        if (ref.current) {
          const rounded = Number(latest.toFixed(decimalPlaces));
          const [whole, fraction] = Math.abs(rounded).toFixed(decimalPlaces).split(".");
          const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
          ref.current.textContent =
            prefix + (rounded < 0 ? "-" : "") + grouped + (fraction ? `.${fraction}` : "") + suffix;
        }
      }),
    [springValue, decimalPlaces, prefix, suffix]
  );

  return <span ref={ref} className={cn("tabular-nums", className)}>0</span>;
}

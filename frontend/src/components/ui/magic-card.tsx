"use client";

import React, { useCallback, useEffect, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";
import { cn } from "@/lib/utils";

export interface MagicCardProps
  extends Omit<HTMLMotionProps<"div">, "children"> {
  readonly children?: React.ReactNode;
  readonly className?: string;
  readonly gradientSize?: number;
  readonly borderColor?: string;
  readonly spotlightColor?: string;
}

export function MagicCard({
  children,
  className,
  gradientSize = 260,
  borderColor = "rgba(19, 93, 102, 0.36)",
  spotlightColor = "rgba(0, 68, 76, 0.045)",
  style,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: MagicCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-gradientSize);
  const mouseY = useMotionValue(-gradientSize);
  const gradientSizeRef = useRef(gradientSize);
  const prefersReducedMotionRef = useRef(prefersReducedMotion);

  useEffect(() => {
    gradientSizeRef.current = gradientSize;
  }, [gradientSize]);

  useEffect(() => {
    prefersReducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  const borderBackground = useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${borderColor}, transparent 75%)`;
  const spotlightBackground = useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  const updatePointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (prefersReducedMotionRef.current) return;
      updatePointer(e);
    },
    [onPointerMove, updatePointer]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(e);
      if (prefersReducedMotionRef.current) return;
      updatePointer(e);
    },
    [onPointerEnter, updatePointer]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      const off = -gradientSizeRef.current;
      mouseX.set(off);
      mouseY.set(off);
    },
    [onPointerLeave, mouseX, mouseY]
  );

  return (
    <motion.div
      {...rest}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={style}
      className={cn(
        "group relative isolate overflow-hidden rounded-[20px] border border-light-outline-variant/65 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container shadow-[0_2px_10px_rgba(0,68,76,0.03)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.3)] transition-shadow duration-300 hover:shadow-[0_14px_32px_rgba(0,68,76,0.09)] dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.45)]",
        className
      )}
    >
      {/* Subtle pointer-tracking border sheen */}
      <motion.div
        aria-hidden="true"
        suppressHydrationWarning
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
        style={{
          padding: "1px",
          background: borderBackground,
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      {/* Whisper interior spotlight */}
      <motion.div
        aria-hidden="true"
        suppressHydrationWarning
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
        style={{ background: spotlightBackground }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

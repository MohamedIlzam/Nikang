"use client";

import { motion, useScroll, type MotionProps } from "motion/react";
import { cn } from "@/lib/utils";

export interface ScrollProgressProps
  extends Omit<React.HTMLAttributes<HTMLElement>, keyof MotionProps> {
  readonly ref?: React.Ref<HTMLDivElement>;
}

export function ScrollProgress({
  className,
  ref,
  ...props
}: ScrollProgressProps) {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-light-primary dark:bg-dark-primary",
        className
      )}
      style={{
        scaleX: scrollYProgress,
      }}
      {...props}
    />
  );
}

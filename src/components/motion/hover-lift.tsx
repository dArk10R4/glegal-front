"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

interface HoverLiftProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  lift?: number;
  className?: string;
}

export function HoverLift({
  children,
  lift = -4,
  className,
  ...props
}: HoverLiftProps) {
  return (
    <motion.div
      whileHover={{
        y: lift,
        transition: { duration: 0.2, ease: "easeOut" },
      }}
      whileTap={{ scale: 0.98 }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

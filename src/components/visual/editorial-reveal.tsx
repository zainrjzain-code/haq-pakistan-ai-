"use client";

import React from "react";
import { motion } from "motion/react";

/**
 * Restrained editorial viewport reveal.
 * Fades in gently with a subtle 8px vertical settle; respects reduced-motion via MotionConfig.
 */
export function EditorialReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

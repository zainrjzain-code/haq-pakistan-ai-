"use client";

import React from "react";
import { MotionConfig } from "motion/react";
import { LanguageProvider } from "@/lib/i18n/language-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>{children}</LanguageProvider>
    </MotionConfig>
  );
}

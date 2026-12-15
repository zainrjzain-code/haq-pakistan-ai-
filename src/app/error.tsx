"use client";

import React from "react";
import { Button } from "@/components/ui/primitives";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-2xl font-bold text-[#123C32]">
        Something went wrong while loading this view
      </h1>
      <p className="text-sm text-[#4C5850]">
        Your private data remains safe. Please retry or use Emergency Helplines (15 / 1122 / 1099) if you need urgent assistance.
      </p>
      <Button type="button" onClick={() => reset()}>
        Try Again
      </Button>
    </div>
  );
}

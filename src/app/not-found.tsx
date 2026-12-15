import React from "react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <span className="inline-block px-3 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] text-xs font-bold">
        404 • Page Not Found
      </span>
      <h1 className="text-2xl sm:text-3xl font-bold text-[#123C32]">
        We could not find that page
      </h1>
      <p className="text-sm text-[#4C5850]">
        Return to HAQ Pakistan AI to search verified laws, find government authorities, or ask for guided legal steps.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-[#123C32] text-white text-xs font-semibold"
        >
          Back to Home
        </Link>
        <Link
          href="/ask"
          className="px-5 py-2.5 rounded-xl bg-white border border-[#202923]/15 text-[#123C32] text-xs font-semibold"
        >
          Ask Haq AI
        </Link>
      </div>
    </div>
  );
}

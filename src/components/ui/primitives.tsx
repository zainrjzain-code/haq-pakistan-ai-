import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        verified:
          "bg-[#1B5545]/10 text-[#123C32] border border-[#1B5545]/25",
        federal:
          "bg-[#123C32] text-[#F8F7F2]",
        punjab:
          "bg-[#C9A96E]/20 text-[#123C32] border border-[#C9A96E]/50",
        caution:
          "bg-[#FEF6EC] text-[#9A5B13] border border-[#9A5B13]/25",
        emergency:
          "bg-[#9E2A2B] text-white",
        neutral:
          "bg-[#EFECE4] text-[#202923] border border-[#202923]/10",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5545] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#123C32] text-white hover:bg-[#1B5545] shadow-sm",
        gold:
          "bg-[#C9A96E] text-[#123C32] font-semibold hover:bg-[#d4b67d]",
        outline:
          "bg-white text-[#123C32] border border-[#202923]/15 hover:border-[#123C32]/40 hover:bg-[#F8F7F2]",
        ghost:
          "text-[#202923] hover:bg-[#202923]/5",
        emergency:
          "bg-[#9E2A2B] text-white hover:bg-[#822021] shadow-sm",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export function Button({
  className,
  variant,
  size,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-xl bg-[#202923]/8",
        className
      )}
    />
  );
}

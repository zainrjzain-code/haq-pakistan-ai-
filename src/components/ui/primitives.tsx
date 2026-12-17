import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        verified:
          "bg-[#1D4D40]/10 text-[#14362D] border border-[#1D4D40]/25",
        federal:
          "bg-[#14362D] text-[#FAF8F3]",
        punjab:
          "bg-[#F1EFE8] text-[#14362D] border border-[#B08D57]/45",
        caution:
          "bg-[#FEF7EC] text-[#8F5310] border border-[#8F5310]/25",
        emergency:
          "bg-[#962626] text-white",
        neutral:
          "bg-[#F1EFE8] text-[#1E2420] border border-[#1E2420]/12",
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
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4D40] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#14362D] text-white hover:bg-[#1D4D40]",
        gold:
          "bg-[#B08D57] text-[#14362D] font-semibold hover:bg-[#c09d67]",
        outline:
          "bg-white text-[#14362D] border border-[#1E2420]/20 hover:border-[#14362D] hover:bg-[#FAF8F3]",
        ghost:
          "text-[#1E2420] hover:bg-[#1E2420]/6",
        emergency:
          "bg-[#962626] text-white hover:bg-[#7d1f1f]",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-sm",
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
      className={cn("animate-pulse rounded-md bg-[#1E2420]/8", className)}
    />
  );
}

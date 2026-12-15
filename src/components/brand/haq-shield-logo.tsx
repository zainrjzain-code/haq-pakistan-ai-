import React from "react";

interface HaqShieldLogoProps {
  variant?: "dark-on-light" | "gold-on-dark";
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function HaqShieldLogo({
  variant = "dark-on-light",
  showWordmark = true,
  size = "md",
  className = "",
}: HaqShieldLogoProps) {
  const iconDims =
    size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10";

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <span
        className={`${iconDims} rounded-xl flex items-center justify-center shrink-0 ${
          variant === "gold-on-dark"
            ? "bg-[#1B5545] border border-[#C9A96E]/35"
            : "bg-[#123C32] shadow-sm"
        }`}
      >
        <svg
          viewBox="0 0 256 256"
          fill="none"
          className="w-[76%] h-[76%]"
          aria-hidden="true"
        >
          <circle cx="128" cy="24" r="7" fill="#C9A96E" />
          <path
            d="M106 39.5C119.5 37.2 136.5 37.2 150 39.5"
            stroke="#C9A96E"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M88 53C113 48.2 143 48.2 168 53"
            stroke="#C9A96E"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M44 88C72 67 100 59 128 59C156 59 184 67 212 88L209 113C184 98 157 88 128 88C104 88 83 94 67 102L74 128L103 121V146L57 158C49 137 45 113 44 88Z"
            fill="#C9A96E"
          />
          <path
            d="M64 173L103 163V214C86 202 73 188 64 173Z"
            fill="#C9A96E"
          />
          <path
            d="M114 101H142V222L128 234L114 222V101Z"
            fill="#C9A96E"
          />
          <path
            d="M153 120C173 123 190 130 205 139C194 171 177 197 153 214V157L171 146L153 141V120Z"
            fill="#C9A96E"
          />
        </svg>
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`font-bold tracking-tight ${
                size === "lg" ? "text-xl" : "text-base"
              } ${
                variant === "gold-on-dark" ? "text-white" : "text-[#123C32]"
              }`}
            >
              HAQ Pakistan
            </span>
            <span
              className={`text-[11px] font-bold px-1.5 py-0.5 rounded tracking-wider ${
                variant === "gold-on-dark"
                  ? "bg-[#C9A96E]/20 text-[#C9A96E] border border-[#C9A96E]/40"
                  : "bg-[#123C32] text-[#C9A96E]"
              }`}
            >
              AI
            </span>
          </span>
          <span
            className={`text-[11px] font-medium ${
              variant === "gold-on-dark"
                ? "text-[#F8F7F2]/75"
                : "text-[#1B5545]"
            }`}
          >
            حق پاکستان • Citizen Rights
          </span>
        </span>
      )}
    </span>
  );
}

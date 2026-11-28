import React from "react";

interface WaxSealProps {
  monogram: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  cracked?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export const WaxSeal: React.FC<WaxSealProps> = ({
  monogram,
  color = "#8B1E1E",
  size = "md",
  cracked = false,
  interactive = false,
  onClick,
  ariaLabel = "Balmumu mühür",
}) => {
  const sizeClass =
    size === "sm"
      ? "w-10 h-10 text-sm"
      : size === "lg"
        ? "w-20 h-20 text-2xl"
        : "w-14 h-14 text-lg";

  const content = (
    <div
      className={`relative inline-flex items-center justify-center select-none ${sizeClass}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-[0_4px_8px_rgba(40,15,10,0.3)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`waxGrad-${monogram}-${size}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#B93829" />
            <stop offset="55%" stopColor={color} />
            <stop offset="100%" stopColor="#581111" />
          </radialGradient>
        </defs>

        {/* Organic molten wax perimeter */}
        <path
          d="M50,4 C62,3 71,9 80,14 C89,19 95,29 96,42 C97,53 93,65 89,75 C84,85 74,93 62,95 C50,97 38,95 27,90 C16,85 8,74 6,61 C4,49 6,36 12,25 C18,14 29,6 40,5 C43,4.5 47,4 50,4 Z"
          fill={`url(#waxGrad-${monogram}-${size})`}
        />

        {/* Pressed inner ring */}
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke="rgba(255, 232, 214, 0.28)"
          strokeWidth="2.5"
        />
        <circle
          cx="50"
          cy="50"
          r="30"
          fill="rgba(45, 8, 8, 0.22)"
          stroke="rgba(45, 8, 8, 0.35)"
          strokeWidth="1.5"
        />

        {/* Crack fracture lines when breaking */}
        {cracked && (
          <g stroke="#F7F4EE" strokeWidth="2.2" strokeLinecap="round" opacity="0.85">
            <path d="M50,12 L46,35 L55,52 L44,72 L49,90" fill="none" />
            <path d="M22,38 L46,45 L78,60" fill="none" />
          </g>
        )}
      </svg>

      <span
        className="absolute inset-0 flex items-center justify-center font-display font-bold tracking-wider text-[#FDE8D7] pointer-events-none"
        style={{ textShadow: "0 1px 2px rgba(45, 8, 8, 0.65)" }}
      >
        {monogram}
      </span>
    </div>
  );

  if (interactive && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="group relative inline-flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B1E1E] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return content;
};

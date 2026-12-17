import React, { useId } from "react";

/**
 * "VP" monogram on a data-themed mark: a rounded tile carrying the brand
 * gradient, a stacked-store motif (three data layers) behind the letters
 * and a small node/edge pair, nodding to data engineering.
 */
export default function BrandMark({ size = 26, className = "" }) {
  const id = useId();
  const gradId = `${id}-grad`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="VP"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c5cf6" />
          <stop offset="48%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#e0529c" />
        </linearGradient>
      </defs>

      {/* Tile */}
      <rect x="1" y="1" width="30" height="30" rx="8" fill={`url(#${gradId})`} />

      {/* Data layers (stacked store), faint behind the monogram */}
      <g opacity="0.3" stroke="#ffffff" strokeWidth="1.1" fill="none">
        <ellipse cx="16" cy="8.4" rx="7.4" ry="2.5" />
        <path d="M8.6 8.4v4.1c0 1.38 3.31 2.5 7.4 2.5s7.4-1.12 7.4-2.5V8.4" />
      </g>

      {/* VP monogram */}
      <text
        x="16"
        y="24.4"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontSize="14.5"
        fontWeight="800"
        letterSpacing="-0.6"
        fill="#ffffff"
      >
        VP
      </text>

      {/* Node + edge, bottom-right */}
      <g fill="#ffffff" opacity="0.92">
        <circle cx="26.4" cy="24.6" r="1.5" />
        <circle cx="26.4" cy="19.4" r="1" opacity="0.65" />
        <path
          d="M26.4 20.4v2.7"
          stroke="#ffffff"
          strokeWidth="0.9"
          opacity="0.5"
        />
      </g>
    </svg>
  );
}

"use client";

import { type PayBand, type Proficiency } from "@/data/payBands";

const levelNames: Record<string, string> = {
  L1: "P1 (Entry)",
  L2: "P2 (Professional)",
  L3: "P3 (Senior)",
  L4: "P4 (Lead)",
  L5: "P5 (Principal)",
  L6: "P6 (Executive)",
};

interface PayRangeChartProps {
  band: PayBand;
  level: string;
  proficiency: Proficiency;
  country: string;
}

function formatShort(value: number): string {
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

export default function PayRangeChart({
  band,
  level,
  proficiency,
}: PayRangeChartProps) {
  const { min, max, proficiency_min, proficiency_max, recommended_min, recommended_max } = band;
  const range = max - min;

  const pct = (val: number) => ((val - min) / range) * 100;
  const profMinPct = pct(proficiency_min);
  const profMaxPct = pct(proficiency_max);
  const recMinPct = pct(recommended_min);
  const recMaxPct = pct(recommended_max);

  const padding = { left: 16, right: 16 };
  const svgWidth = 460;
  const svgHeight = 65;
  const barWidth = svgWidth - padding.left - padding.right;
  const barY = 10;
  const barHeight = 24;

  const toX = (pctVal: number) => padding.left + (pctVal / 100) * barWidth;

  const green = "#16a34a";

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      {/* Header */}
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#111464]">
          {levelNames[level] || level}
        </p>
        <p className="text-sm text-gray-500">Job Proficiency: {proficiency}</p>
      </div>

      {/* Chart */}
      <div className="mb-6">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Layer 1: Level band (gray bar) */}
          <rect
            x={padding.left}
            y={barY + barHeight / 2 - 2}
            width={barWidth}
            height={4}
            rx={2}
            fill="#dfe5ec"
          />

          {/* Layer 2: Proficiency range (medium) */}
          <rect
            x={toX(profMinPct)}
            y={barY}
            width={toX(profMaxPct) - toX(profMinPct)}
            height={barHeight}
            rx={4}
            fill={green}
            opacity={0.3}
          />

          {/* Layer 3: Recommended tertile (full) */}
          <rect
            x={toX(recMinPct)}
            y={barY}
            width={toX(recMaxPct) - toX(recMinPct)}
            height={barHeight}
            rx={4}
            fill={green}
            opacity={0.6}
          />

          {/* Tick marks at min, mid, max */}
          {[0, 50, 100].map((p) => (
            <line
              key={p}
              x1={toX(p)}
              y1={barY + barHeight / 2 - 2}
              x2={toX(p)}
              y2={barY + barHeight + 10}
              stroke="#c0c5cc"
              strokeWidth={1}
            />
          ))}

          {/* Min label */}
          <text
            x={padding.left}
            y={barY + barHeight + 24}
            textAnchor="start"
            fontSize="12"
            fill="#9ca3af"
          >
            {formatShort(min)}
          </text>

          {/* Mid label */}
          <text
            x={toX(50)}
            y={barY + barHeight + 24}
            textAnchor="middle"
            fontSize="12"
            fill="#9ca3af"
          >
            {formatShort(Math.round((min + max) / 2))}
          </text>

          {/* Max label */}
          <text
            x={padding.left + barWidth}
            y={barY + barHeight + 24}
            textAnchor="end"
            fontSize="12"
            fill="#9ca3af"
          >
            {formatShort(max)}
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-0.5 w-3.5 bg-[#dfe5ec]" />
          <span className="text-sm text-gray-600">
            Pay band: {formatShort(min)}-{formatShort(max)}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-3.5 w-3.5 rounded-sm" style={{ backgroundColor: green, opacity: 0.3 }} />
          <span className="text-sm text-gray-600">
            Proficiency range: {formatShort(proficiency_min)}-
            {formatShort(proficiency_max)}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-3.5 w-3.5 rounded-sm" style={{ backgroundColor: green, opacity: 0.6 }} />
          <span className="text-sm text-gray-600">
            Recommended: {formatShort(recommended_min)}-{formatShort(recommended_max)}
          </span>
        </div>
      </div>
    </div>
  );
}

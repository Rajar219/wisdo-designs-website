"use client";

import React from "react";
import { formatINR, formatPercent } from "../../lib/ai-tools/format";

interface ExpenseDonutChartProps {
  totalTrackedCosts: number | null;
  cogs: number | null;
  opex: number | null;
  payroll: number | null;
}

export function ExpenseDonutChart({
  totalTrackedCosts,
  cogs,
  opex,
  payroll,
}: ExpenseDonutChartProps) {
  const cogsVal = Math.max(0, cogs ?? 0);
  const opexVal = Math.max(0, opex ?? 0);
  const payrollVal = Math.max(0, payroll ?? 0);
  const sum = cogsVal + opexVal + payrollVal;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const slices = [
    {
      label: "Stock / Materials",
      value: cogsVal,
      pct: sum > 0 ? (cogsVal / sum) * 100 : 0,
      color: "#064E3B",
    },
    {
      label: "Operating Expenses",
      value: opexVal,
      pct: sum > 0 ? (opexVal / sum) * 100 : 0,
      color: "#34D399",
    },
    {
      label: "Staff Salaries",
      value: payrollVal,
      pct: sum > 0 ? (payrollVal / sum) * 100 : 0,
      color: "#CBD5E1",
    },
  ];

  // Build cumulative stroke offsets safely without reassignment mutation during render
  const segments = slices.reduce<
    {
      label: string;
      value: number;
      pct: number;
      color: string;
      dash: number;
      offset: number;
    }[]
  >((acc, slice) => {
    const prevUsed = acc.reduce((s, item) => s + item.dash, 0);
    const dash = sum > 0 ? (slice.value / sum) * circumference : 0;
    acc.push({
      ...slice,
      dash,
      offset: -prevUsed,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      {/* SVG Donut */}
      <div className="relative w-40 h-40 shrink-0">
        <svg
          viewBox="0 0 150 150"
          role="img"
          aria-label="Expense breakdown donut chart"
          className="w-full h-full"
        >
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="22"
          />
          {sum > 0 &&
            segments.map((seg) => (
              <circle
                key={seg.label}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="22"
                strokeDasharray={`${seg.dash} ${circumference}`}
                strokeDashoffset={seg.offset}
                transform="rotate(-90 75 75)"
              />
            ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="text-[13px] font-bold text-[#111827] tabular-nums">
            {totalTrackedCosts !== null ? formatINR(totalTrackedCosts) : "₹0"}
          </span>
          <span className="text-[11px] text-[#64748B]">Total</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex-1 w-full space-y-3 text-xs sm:text-[13px]">
        {segments.map((seg) => (
          <div
            key={seg.label}
            className="flex items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2 text-[#111827] font-medium">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span>{seg.label}</span>
            </span>
            <span className="text-[#475569] tabular-nums font-semibold">
              {formatPercent(seg.pct, 1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

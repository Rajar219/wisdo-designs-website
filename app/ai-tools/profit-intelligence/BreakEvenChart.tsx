"use client";

import React from "react";
import { formatINR, formatNumber } from "../../lib/ai-tools/format";

interface BreakEvenChartProps {
  effectiveSellingPrice: number;
  totalVariableCostPerUnit: number;
  monthlyFixedExpenses: number;
  currentVolume: number;
  breakEvenUnitsExact: number | null;
  breakEvenUnitsRounded: number | null;
}

export function BreakEvenChart({
  effectiveSellingPrice,
  totalVariableCostPerUnit,
  monthlyFixedExpenses,
  currentVolume,
  breakEvenUnitsExact,
  breakEvenUnitsRounded,
}: BreakEvenChartProps) {
  const maxVolume = Math.max(
    10,
    currentVolume * 1.45,
    breakEvenUnitsExact !== null ? breakEvenUnitsExact * 1.65 : 100
  );

  const revenueAtMax = effectiveSellingPrice * maxVolume;
  const totalCostAtMax =
    monthlyFixedExpenses + totalVariableCostPerUnit * maxVolume;
  const maxY = Math.max(1000, revenueAtMax, totalCostAtMax) * 1.1;

  const W = 560;
  const H = 230;
  const padL = 66;
  const padR = 20;
  const padT = 26;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (vol: number) => padL + (vol / maxVolume) * plotW;
  const toY = (val: number) => padT + plotH - (val / maxY) * plotH;

  const x0 = toX(0);
  const xMax = toX(maxVolume);
  const yRev0 = toY(0);
  const yRevMax = toY(revenueAtMax);
  const yCost0 = toY(monthlyFixedExpenses);
  const yCostMax = toY(totalCostAtMax);

  const showBe =
    breakEvenUnitsExact !== null &&
    breakEvenUnitsExact >= 0 &&
    breakEvenUnitsExact <= maxVolume;
  const beX = showBe ? toX(breakEvenUnitsExact) : null;
  const beY = showBe
    ? toY(effectiveSellingPrice * breakEvenUnitsExact)
    : null;

  const yTicks = [0, 0.33, 0.66, 1].map((ratio) => ({
    val: maxY * ratio,
    y: toY(maxY * ratio),
  }));

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
            <span className="w-3 h-0.5 bg-[#059669] inline-block" />
            Revenue
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#475569]">
            <span className="w-3 h-0.5 bg-[#D97706] inline-block" />
            Total Cost
          </span>
        </div>
        {breakEvenUnitsRounded !== null && (
          <span className="px-2 py-0.5 rounded bg-[#082F29] text-white text-[11px] font-semibold tabular-nums">
            Break-even: {formatNumber(breakEvenUnitsRounded)} units
          </span>
        )}
      </div>

      <div className="rounded-lg bg-[#FAFBFB] border border-[#E5E7EB] p-2 overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Break-even revenue versus total cost chart"
          className="w-full h-auto"
        >
          {yTicks.map((t, idx) => (
            <g key={idx}>
              <line
                x1={padL}
                y1={t.y}
                x2={W - padR}
                y2={t.y}
                stroke="#E5E7EB"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={t.y + 3.5}
                textAnchor="end"
                className="fill-[#64748B] text-[10px]"
              >
                {formatINR(t.val, { compact: true })}
              </text>
            </g>
          ))}

          {/* Shaded profit zone */}
          {showBe && beX !== null && beY !== null && (
            <polygon
              points={`${beX},${beY} ${xMax},${yRevMax} ${xMax},${yCostMax}`}
              fill="rgba(5, 150, 105, 0.10)"
            />
          )}

          {/* Total Cost Line (Warm Amber matching reference) */}
          <line
            x1={x0}
            y1={yCost0}
            x2={xMax}
            y2={yCostMax}
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Revenue Line (Emerald Green matching reference) */}
          <line
            x1={x0}
            y1={yRev0}
            x2={xMax}
            y2={yRevMax}
            stroke="#059669"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Break-even point */}
          {showBe && beX !== null && beY !== null && (
            <g>
              <line
                x1={beX}
                y1={beY}
                x2={beX}
                y2={padT + plotH}
                stroke="#064E3B"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={beX}
                cy={beY}
                r="5"
                fill="#064E3B"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}

          <text
            x={x0}
            y={H - 8}
            textAnchor="start"
            className="fill-[#64748B] text-[10px]"
          >
            0
          </text>
          <text
            x={toX(Math.min(maxVolume, Math.max(0, currentVolume)))}
            y={H - 8}
            textAnchor="middle"
            className="fill-[#064E3B] text-[10px] font-semibold"
          >
            Current ({formatNumber(currentVolume)})
          </text>
          <text
            x={xMax}
            y={H - 8}
            textAnchor="end"
            className="fill-[#64748B] text-[10px]"
          >
            {formatNumber(Math.round(maxVolume))} units
          </text>
        </svg>
      </div>
    </div>
  );
}

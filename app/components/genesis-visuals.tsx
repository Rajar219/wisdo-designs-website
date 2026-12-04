"use client";

import React from "react";
import type { CompanionAnimationState } from "../lib/genesis-companion-controller";

export const STATE_DISPLAY_LABELS: Readonly<
  Record<CompanionAnimationState, string>
> = {
  idle: "Ready",
  hover: "Attentive",
  activation: "Online",
  listening: "Listening",
  thinking: "Thinking",
  responding: "Replying",
  standby: "Standby",
  "wake-up": "Waking",
};

const PARTICLES = [
  { left: "22%", bottom: "18%", delay: "0s", size: "w-1.5 h-1.5" },
  { left: "38%", bottom: "14%", delay: "0.9s", size: "w-1 h-1" },
  { left: "58%", bottom: "16%", delay: "1.6s", size: "w-1.5 h-1.5" },
  { left: "74%", bottom: "20%", delay: "0.4s", size: "w-1 h-1" },
  { left: "48%", bottom: "22%", delay: "2.2s", size: "w-1 h-1" },
];

export function GenesisWaveform({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center gap-[2.5px] h-3.5 px-1"
    >
      {[0.45, 0.85, 1, 0.72, 0.5].map((heightRatio, idx) => (
        <span
          key={idx}
          style={{
            height: `${Math.round(heightRatio * 14)}px`,
            animationDelay: `${idx * 110}ms`,
          }}
          className={`w-[2px] rounded-full bg-[#00C878] origin-center ${
            active ? "genesis-wave-bar" : "opacity-65"
          }`}
        />
      ))}
    </span>
  );
}

export function GenesisWelcomeEmblem() {
  return (
    <div
      aria-hidden="true"
      className="relative w-24 h-24 mx-auto flex items-center justify-center select-none"
    >
      <div className="genesis-radial-lines absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(0,200,120,0.2)_0%,rgba(16,62,48,0.08)_46%,transparent_72%)]" />

      <svg
        viewBox="0 0 120 120"
        className="w-24 h-24 overflow-visible"
        fill="none"
      >
        <g className="genesis-radial-lines" stroke="#103E30" strokeOpacity="0.32">
          <line x1="60" y1="4" x2="60" y2="16" strokeWidth="1.2" />
          <line x1="60" y1="104" x2="60" y2="116" strokeWidth="1.2" />
          <line x1="4" y1="60" x2="16" y2="60" strokeWidth="1.2" />
          <line x1="104" y1="60" x2="116" y2="60" strokeWidth="1.2" />
          <line x1="20" y1="20" x2="29" y2="29" strokeWidth="1" />
          <line x1="91" y1="91" x2="100" y2="100" strokeWidth="1" />
          <line x1="100" y1="20" x2="91" y2="29" strokeWidth="1" />
          <line x1="29" y1="91" x2="20" y2="100" strokeWidth="1" />
        </g>

        <g className="genesis-emblem-orbit">
          <circle
            cx="60"
            cy="60"
            r="42"
            stroke="#BFCBC6"
            strokeWidth="1.2"
            strokeDasharray="10 6 3 6"
          />
          <circle cx="60" cy="18" r="2.2" fill="#00C878" />
          <circle cx="60" cy="102" r="1.8" fill="#103E30" />
        </g>

        <polygon
          points="60,29 86,44 86,76 60,91 34,76 34,44"
          fill="#071C17"
          stroke="#00C878"
          strokeWidth="1.6"
        />
        <polygon
          points="60,35 80,47 80,73 60,85 40,73 40,47"
          fill="none"
          stroke="#BFCBC6"
          strokeOpacity="0.38"
          strokeWidth="0.9"
        />
        <path
          d="M46 51L52 70L60 56L68 70L74 51"
          stroke="#F4F7F5"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="46" r="2" fill="#00C878" />
      </svg>
    </div>
  );
}

export function GenesisMascotPlatform({
  companionImage,
  companionState,
  assetError,
  onAssetError,
  onWakeHover,
}: {
  companionImage: string;
  companionState: CompanionAnimationState;
  assetError: boolean;
  onAssetError: () => void;
  onWakeHover: () => void;
}) {
  return (
    <div
      className="hidden md:flex flex-col items-center justify-end shrink-0 relative w-[188px] lg:w-[214px] pb-1 pointer-events-auto select-none"
      onMouseEnter={onWakeHover}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 260"
        className="absolute bottom-6 w-48 h-60 pointer-events-none opacity-85"
        fill="none"
      >
        <path
          d="M36 205 C14 150, 20 80, 62 34"
          stroke="#BFCBC6"
          strokeWidth="1.5"
          strokeDasharray="6 5"
        />
        <path
          d="M164 205 C186 150, 180 80, 138 34"
          stroke="#00C878"
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />
        <circle cx="62" cy="34" r="2.5" fill="#00C878" />
        <circle cx="138" cy="34" r="2.5" fill="#BFCBC6" />
      </svg>

      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            style={{ left: p.left, bottom: p.bottom, animationDelay: p.delay }}
            className={`genesis-particle absolute ${p.size} rounded-full ${
              idx % 2 === 1 ? "bg-[#BFCBC6]" : "bg-[#00C878]"
            } shadow-[0_0_8px_rgba(0,200,120,0.8)]`}
          />
        ))}
      </div>

      {!assetError && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={companionImage}
          alt="GENESIS robotic companion"
          width={214}
          height={321}
          onError={onAssetError}
          className="genesis-companion-art relative z-10 w-full h-auto max-h-[296px] lg:max-h-[322px] object-contain [mask-image:linear-gradient(to_bottom,black_89%,transparent_100%)]"
        />
      )}

      <div
        aria-hidden="true"
        className="genesis-platform-ring relative z-0 -mt-5 w-[166px] h-[34px] flex items-center justify-center pointer-events-none"
      >
        <div className="w-full h-full rounded-[100%] border border-[#00C878]/75 bg-[radial-gradient(ellipse_at_center,rgba(0,200,120,0.25)_0%,rgba(191,203,198,0.16)_60%,transparent_80%)] shadow-[0_0_20px_rgba(0,200,120,0.35)]" />
        <div className="absolute inset-[5px_18px] rounded-[100%] border border-[#F4F7F5]/45" />
      </div>

      <div className="genesis-launcher-titanium relative z-20 -mt-2 px-3.5 py-1.5 bg-gradient-to-r from-[#F4F7F5] to-[#dfe7e3] border border-[#BFCBC6] shadow-[0_10px_24px_rgba(7,28,23,0.22)] text-center">
        <div className="flex items-center justify-center gap-1.5">
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-full ${
              companionState === "standby" ? "bg-[#BFCBC6]" : "bg-[#00C878]"
            }`}
          />
          <span className="font-[family-name:var(--font-orbitron)] text-[10.5px] font-bold tracking-[0.16em] text-[#071C17]">
            GENESIS
          </span>
        </div>
        <p className="text-[9.5px] font-semibold tracking-wider uppercase text-[#103E30]">
          {STATE_DISPLAY_LABELS[companionState]}
        </p>
      </div>
    </div>
  );
}

export function GenesisClosedLauncher({
  companionImage,
  companionState,
  assetError,
  buttonRef,
  onOpen,
  onHover,
  onFocus,
  onAssetError,
}: {
  companionImage: string;
  companionState: CompanionAnimationState;
  assetError: boolean;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
  onHover: (active: boolean) => void;
  onFocus: () => void;
  onAssetError: () => void;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onOpen}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={onFocus}
      onBlur={() => onHover(false)}
      aria-expanded={false}
      aria-controls="genesis-chat-panel"
      aria-label="Open GENESIS AI companion"
      className="pointer-events-auto group relative flex items-end gap-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C878] select-none cursor-pointer"
    >
      <div className="relative flex flex-col items-center -mr-2 z-10">
        <span
          aria-hidden="true"
          className="genesis-platform-ring absolute bottom-0 w-20 h-5 rounded-[100%] border border-[#00C878]/70 bg-[radial-gradient(ellipse_at_center,rgba(0,200,120,0.28)_0%,transparent_76%)] pointer-events-none"
        />
        {!assetError && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={companionImage}
            alt="GENESIS digital companion"
            width={74}
            height={111}
            decoding="async"
            onError={onAssetError}
            className="genesis-companion-art relative z-10 w-[64px] h-[96px] sm:w-[74px] sm:h-[110px] object-contain [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)]"
          />
        )}
      </div>
      <div className="genesis-launcher-titanium mb-1.5 pl-4 pr-3.5 py-2 bg-gradient-to-br from-[#F4F7F5] via-[#eef2f0] to-[#d6dfdb] border border-[#BFCBC6] shadow-[0_14px_28px_-8px_rgba(7,28,23,0.32)] text-left">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full ${
              companionState === "standby" ? "bg-[#BFCBC6]" : "bg-[#00C878]"
            }`}
          />
          <span className="font-[family-name:var(--font-orbitron)] text-[10.5px] font-bold tracking-[0.14em] text-[#071C17]">
            GENESIS AI
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="text-[8.5px] font-bold uppercase tracking-widest text-[#103E30]">
            Public Beta
          </span>
          <span className="text-[9px] text-[#071C17]/65">
            · {STATE_DISPLAY_LABELS[companionState]}
          </span>
        </div>
      </div>
    </button>
  );
}

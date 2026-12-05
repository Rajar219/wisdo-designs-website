"use client";

import React, { useSyncExternalStore } from "react";
import { Check, Lock, RotateCcw } from "lucide-react";

const CONSENT_KEY = "wisdo_privacy_prefs_v1";
const CONSENT_EVENT = "wisdo-consent-updated";

export interface PrivacyConsentPrefs {
  essentialLocal: true;
  optionalAnalytics: boolean;
  optionalAds: false; // Strictly disabled platform-wide until approved & integrated
  updatedAtIso: string | null;
}

const DEFAULT_PREFS: PrivacyConsentPrefs = {
  essentialLocal: true,
  optionalAnalytics: false,
  optionalAds: false,
  updatedAtIso: null,
};

let cachedRaw: string | null = null;
let cachedParsed: PrivacyConsentPrefs = DEFAULT_PREFS;

function readPrefsSnapshot(): PrivacyConsentPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_PREFS;
      return cachedParsed;
    }
    const obj = JSON.parse(raw) as Partial<PrivacyConsentPrefs>;
    cachedParsed = {
      essentialLocal: true,
      optionalAnalytics: Boolean(obj.optionalAnalytics),
      optionalAds: false,
      updatedAtIso:
        typeof obj.updatedAtIso === "string" ? obj.updatedAtIso : null,
    };
    return cachedParsed;
  } catch {
    return DEFAULT_PREFS;
  }
}

function subscribePrefs(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function savePrefs(analytics: boolean) {
  if (typeof window === "undefined") return;
  const payload: PrivacyConsentPrefs = {
    essentialLocal: true,
    optionalAnalytics: analytics,
    optionalAds: false,
    updatedAtIso: new Date().toISOString(),
  };
  const serialized = JSON.stringify(payload);
  window.localStorage.setItem(CONSENT_KEY, serialized);
  cachedRaw = serialized;
  cachedParsed = payload;
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function PrivacyPreferencesWidget() {
  const prefs = useSyncExternalStore(
    subscribePrefs,
    readPrefsSnapshot,
    () => DEFAULT_PREFS
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Privacy &amp; Storage Preferences
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Optional analytics and advertising remain off unless explicitly enabled and permitted.
          </p>
        </div>
        {prefs.updatedAtIso && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B4437] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <Check className="w-3 h-3" />
            <span>Saved locally</span>
          </span>
        )}
      </div>

      <div className="space-y-3 text-xs">
        <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="font-bold text-slate-900">
              Essential Browser Storage (Always Active)
            </p>
            <p className="text-slate-500 mt-0.5">
              Stores strictly local preferences you choose (recent/pinned tools and consent state). No tracking IDs or user files are stored.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold shrink-0">
            <Lock className="w-3 h-3" />
            <span>Required</span>
          </span>
        </div>

        <label className="rounded-xl bg-white border border-slate-200 p-3.5 flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="font-bold text-slate-900">
              Optional Future Analytics Preference
            </p>
            <p className="text-slate-500 mt-0.5">
              Currently inactive (zero advertising or third-party ad pixels loaded). When enabled in future, only counts if you opt in here.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.optionalAnalytics}
            onChange={(e) => savePrefs(e.target.checked)}
            className="w-4 h-4 accent-[#0B4437] shrink-0"
          />
        </label>

        <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex items-center justify-between gap-4 opacity-80">
          <div>
            <p className="font-bold text-slate-900">
              Advertising &amp; Personalization Cookies
            </p>
            <p className="text-slate-500 mt-0.5">
              Globally disabled across this release (`NEXT_PUBLIC_WISDO_ADS_ENABLED=false`). No ad networks are loaded.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 font-semibold shrink-0">
            Disabled
          </span>
        </div>
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.localStorage.removeItem("wisdo_tools_recent_v1");
              window.localStorage.removeItem("wisdo_tools_favorites_v1");
              savePrefs(false);
            }
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear All Local Preferences</span>
        </button>
      </div>
    </div>
  );
}

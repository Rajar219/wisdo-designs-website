"use client";

import { useSyncExternalStore } from "react";

const RECENT_KEY = "wisdo_tools_recent_v1";
const FAVORITES_KEY = "wisdo_tools_favorites_v1";
const PREFS_EVENT = "wisdo-tools-prefs-updated";

const EMPTY_LIST: string[] = [];
let cachedRecentsRaw: string | null = null;
let cachedRecentsParsed: string[] = EMPTY_LIST;
let cachedFavsRaw: string | null = null;
let cachedFavsParsed: string[] = EMPTY_LIST;

function notifyPrefsListeners() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PREFS_EVENT));
  }
}

function subscribePrefs(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PREFS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PREFS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function readRecentToolSlugs(): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (raw === cachedRecentsRaw) return cachedRecentsParsed;
    cachedRecentsRaw = raw;
    if (!raw) {
      cachedRecentsParsed = EMPTY_LIST;
      return cachedRecentsParsed;
    }
    const parsed = JSON.parse(raw);
    cachedRecentsParsed = Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === "string").slice(0, 8)
      : EMPTY_LIST;
    return cachedRecentsParsed;
  } catch {
    return EMPTY_LIST;
  }
}

export function recordRecentToolSlug(slug: string): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  const next = [slug, ...readRecentToolSlugs().filter((s) => s !== slug)].slice(0, 6);
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(RECENT_KEY, serialized);
    cachedRecentsRaw = serialized;
    cachedRecentsParsed = next;
    notifyPrefsListeners();
  } catch {
    // Ignore storage errors cleanly
  }
  return next;
}

export function readFavoriteToolSlugs(): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw === cachedFavsRaw) return cachedFavsParsed;
    cachedFavsRaw = raw;
    if (!raw) {
      cachedFavsParsed = EMPTY_LIST;
      return cachedFavsParsed;
    }
    const parsed = JSON.parse(raw);
    cachedFavsParsed = Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === "string")
      : EMPTY_LIST;
    return cachedFavsParsed;
  } catch {
    return EMPTY_LIST;
  }
}

export function toggleFavoriteToolSlug(slug: string): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  const current = readFavoriteToolSlugs();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(FAVORITES_KEY, serialized);
    cachedFavsRaw = serialized;
    cachedFavsParsed = next;
    notifyPrefsListeners();
  } catch {
    // Ignore storage errors cleanly
  }
  return next;
}

export function useRecentToolSlugs(): string[] {
  return useSyncExternalStore(
    subscribePrefs,
    readRecentToolSlugs,
    () => EMPTY_LIST
  );
}

export function useFavoriteToolSlugs(): string[] {
  return useSyncExternalStore(
    subscribePrefs,
    readFavoriteToolSlugs,
    () => EMPTY_LIST
  );
}

/**
 * In-memory multi-tool workflow handoff buffer.
 * Keeps files strictly inside tab JS heap—never saved to disk or localStorage.
 */
interface MultiToolHandoff {
  targetSlug: string;
  files: File[];
  sourceToolName: string;
}

let pendingHandoff: MultiToolHandoff | null = null;

export function stageToolWorkflowHandoff(payload: MultiToolHandoff): void {
  pendingHandoff = payload;
}

export function consumeToolWorkflowHandoff(
  targetSlug: string
): MultiToolHandoff | null {
  if (!pendingHandoff || pendingHandoff.targetSlug !== targetSlug) {
    return null;
  }
  const match = pendingHandoff;
  pendingHandoff = null;
  return match;
}

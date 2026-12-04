"use client";

import React, { useEffect, useRef, useState } from "react";
import { Minus, RotateCcw, Send, X } from "lucide-react";
import "./genesis-companion.css";
import {
  GENESIS_ASSETS,
  createGenesisRuntimeSession,
  isGenesisChatbotEnabled,
  type GenesisLanguage,
  type GenesisReply,
  type GenesisSession,
} from "../lib/genesis-runtime";
import {
  GenesisCompanionController,
  type CompanionAnimationState,
} from "../lib/genesis-companion-controller";

interface ChatMessage {
  id: number;
  sender: "assistant" | "customer";
  text: string;
  language: GenesisLanguage;
  time: string;
}

const STATE_LABELS: Readonly<Record<CompanionAnimationState, string>> = {
  idle: "Ready",
  greeting: "Welcome",
  listening: "Listening",
  thinking: "Thinking",
  responding: "Replying",
  happy: "Happy",
  sleep: "Resting",
  "wake-up": "Waking",
};

export default function GenesisChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [selectedLang, setSelectedLang] = useState<"" | GenesisLanguage>("");
  const [companionState, setCompanionState] =
    useState<CompanionAnimationState>("idle");
  const [isPaused, setIsPaused] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isLoadingRuntime, setIsLoadingRuntime] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [assetError, setAssetError] = useState(false);

  const sessionRef = useRef<GenesisSession | null>(null);
  const controllerRef = useRef<GenesisCompanionController | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(0);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isEnabled = isGenesisChatbotEnabled();

  const formatTime = () =>
    new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date());

  const pushMessage = (
    sender: "assistant" | "customer",
    text: string,
    language: GenesisLanguage
  ) => {
    msgCounterRef.current += 1;
    setMessages((prev) => [
      ...prev,
      {
        id: msgCounterRef.current,
        sender,
        text,
        language,
        time: formatTime(),
      },
    ]);
  };

  useEffect(() => {
    const controller = new GenesisCompanionController({
      sleepAfterMs: 25000,
      onStateChange: setCompanionState,
    });
    controllerRef.current = controller;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    controller.setReducedMotion(motionQuery.matches);
    const onMotionChange = (event: MediaQueryListEvent) => {
      controller.setReducedMotion(event.matches);
    };
    motionQuery.addEventListener("change", onMotionChange);

    const onVisibilityChange = () => {
      const hidden = document.hidden;
      setIsPaused(hidden);
      controller.setPaused(hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (replyTimerRef.current !== null) {
        clearTimeout(replyTimerRef.current);
      }
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = transcriptRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isThinking, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        controllerRef.current?.onMinimize();
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isEnabled) {
    return null;
  }

  const ensureSession = async (): Promise<GenesisSession | null> => {
    if (sessionRef.current) return sessionRef.current;
    setIsLoadingRuntime(true);
    setRuntimeError(null);
    try {
      const session = await createGenesisRuntimeSession();
      sessionRef.current = session;
      const welcome = session.open();
      setMessages([
        {
          id: ++msgCounterRef.current,
          sender: "assistant",
          text: welcome.text,
          language: welcome.language,
          time: formatTime(),
        },
      ]);
      return session;
    } catch {
      setRuntimeError("GENESIS assistant is temporarily unavailable.");
      return null;
    } finally {
      setIsLoadingRuntime(false);
    }
  };

  const handleOpen = async () => {
    setIsOpen(true);
    controllerRef.current?.onOpen();
    await ensureSession();
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 60);
  };

  const handleMinimize = () => {
    setIsOpen(false);
    controllerRef.current?.onMinimize();
    launcherRef.current?.focus();
  };

  const handleClose = () => {
    if (replyTimerRef.current !== null) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsOpen(false);
    setIsThinking(false);
    setDraft("");
    setValidationError(null);
    setSelectedLang("");
    if (sessionRef.current) {
      const welcome = sessionRef.current.reset();
      setMessages([
        {
          id: ++msgCounterRef.current,
          sender: "assistant",
          text: welcome.text,
          language: welcome.language,
          time: formatTime(),
        },
      ]);
    }
    controllerRef.current?.onMinimize();
    launcherRef.current?.focus();
  };

  const handleReset = () => {
    if (!sessionRef.current) return;
    if (replyTimerRef.current !== null) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsThinking(false);
    setDraft("");
    setValidationError(null);
    setSelectedLang("");
    const welcome = sessionRef.current.reset();
    setMessages([
      {
        id: ++msgCounterRef.current,
        sender: "assistant",
        text: welcome.text,
        language: welcome.language,
        time: formatTime(),
      },
    ]);
    controllerRef.current?.onReset();
    textareaRef.current?.focus();
  };

  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value as "" | GenesisLanguage;
    setSelectedLang(value);
    if (!sessionRef.current) return;
    const view = sessionRef.current.setLanguage(value || null);
    if (value) {
      pushMessage("assistant", view.text, view.language);
      controllerRef.current?.onReply(view.route);
    }
  };

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isThinking) return;

    const session = await ensureSession();
    if (!session) return;

    setValidationError(null);
    controllerRef.current?.onSubmit();

    let response: GenesisReply;
    try {
      response = session.reply(draft);
    } catch (problem) {
      if (problem instanceof TypeError) {
        setValidationError("Please enter a valid message up to 1,024 characters.");
        controllerRef.current?.onReply("clarification");
        return;
      }
      setRuntimeError("Unable to process message right now.");
      return;
    }

    if (response.route === "language") {
      setSelectedLang(response.language);
    }

    pushMessage("customer", response.customerText ?? draft, response.language);
    setDraft("");
    setIsThinking(true);

    const motionReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const delayMs = motionReduced ? 40 : 180;

    replyTimerRef.current = setTimeout(() => {
      replyTimerRef.current = null;
      setIsThinking(false);
      pushMessage("assistant", response.text, response.language);
      controllerRef.current?.onReply(response.route);
    }, delayMs);
  };

  const handleDraftChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = event.target.value;
    setDraft(val);
    setValidationError(null);
    controllerRef.current?.onDraft(Boolean(val.trim()));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <div
      className="genesis-companion-stage fixed bottom-3 right-3 left-3 md:left-auto md:bottom-5 md:right-5 z-[90] flex items-end justify-end gap-3 pointer-events-none"
      data-state={companionState}
      data-paused={isPaused ? "true" : "false"}
    >
      {/* OPEN STATE: Desktop companion outside conversation panel + Compact floating panel */}
      {isOpen && (
        <div
          id="genesis-companion-dock"
          className="flex items-end justify-end gap-3 w-full md:w-auto max-w-full"
        >
          {/* Desktop / Tablet: Approved GENESIS character standing cleanly outside the panel */}
          <div
            className="hidden md:flex flex-col items-center justify-end shrink-0 relative w-[176px] lg:w-[200px] pb-1 pointer-events-auto select-none"
            onMouseEnter={() => controllerRef.current?.wakeIfSleeping("idle")}
          >
            <div
              aria-hidden="true"
              className="genesis-companion-aura absolute bottom-7 w-36 h-36 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.28)_0%,rgba(8,76,45,0.08)_55%,transparent_72%)] blur-md pointer-events-none"
            />
            {!assetError && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={GENESIS_ASSETS.companionImage}
                alt="GENESIS robotic companion"
                width={200}
                height={300}
                onError={() => setAssetError(true)}
                className="genesis-companion-art relative z-10 w-full h-auto max-h-[280px] lg:max-h-[310px] object-contain [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)]"
              />
            )}
            <div className="relative z-10 -mt-2 px-3 py-1 rounded-full bg-[#fcfdf9]/95 backdrop-blur-md border border-[#084c2d]/20 shadow-sm text-center">
              <div className="flex items-center justify-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full ${
                    companionState === "sleep"
                      ? "bg-slate-400"
                      : companionState === "thinking"
                        ? "bg-emerald-400 animate-pulse motion-reduce:animate-none"
                        : "bg-emerald-500"
                  }`}
                />
                <span className="text-[11px] font-bold tracking-[0.14em] text-[#084c2d]">
                  GENESIS
                </span>
              </div>
              <p className="text-[10px] font-medium text-[#4c6659] leading-tight">
                Public Beta · {STATE_LABELS[companionState]}
              </p>
            </div>
          </div>

          {/* Compact Pearl White & Doomsday Green Conversation Panel */}
          <section
            id="genesis-chat-panel"
            role="dialog"
            aria-label="GENESIS AI"
            className="pointer-events-auto flex flex-col w-full md:w-[372px] lg:w-[396px] h-[min(78dvh,540px)] md:h-[min(540px,calc(100dvh-4rem))] rounded-2xl overflow-hidden bg-[#fcfdf9] border border-[#084c2d]/20 shadow-[0_22px_55px_-12px_rgba(8,76,45,0.28)] animate-[fade-in-up_0.24s_cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none"
          >
            {/* Header: GENESIS AI / Your digital companion */}
            <header className="shrink-0 flex items-center justify-between gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2.5 bg-gradient-to-r from-[#084c2d] to-[#0a633b] text-white">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                {/* Mobile compact character avatar inside header */}
                {!assetError && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={GENESIS_ASSETS.avatarImage}
                    alt="GENESIS"
                    width={34}
                    height={34}
                    onError={() => setAssetError(true)}
                    className="genesis-companion-art md:hidden w-8 h-8 rounded-full object-cover bg-[#d9efdd] border border-[#c6e58b]/60 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-[13px] sm:text-sm font-bold tracking-wide text-white leading-tight">
                      GENESIS AI
                    </h2>
                    <span className="px-1.5 py-0.5 rounded-full bg-[#c6e58b]/20 border border-[#c6e58b]/45 text-[9.5px] font-semibold tracking-wide text-[#e4f7c5] leading-none whitespace-nowrap">
                      Public Beta
                    </span>
                  </div>
                  <p className="text-[10.5px] sm:text-[11px] text-[#d0ded5] whitespace-nowrap leading-tight">
                    Your digital companion
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                <label className="sr-only" htmlFor="genesis-language-select">
                  Conversation language
                </label>
                <select
                  id="genesis-language-select"
                  value={selectedLang}
                  onChange={handleLanguageChange}
                  aria-label="Conversation language"
                  className="h-7 sm:h-8 px-1 sm:px-1.5 rounded-lg bg-[#0d5d39] hover:bg-[#106c43] border border-white/20 text-[10.5px] sm:text-[11px] font-medium text-white focus-visible:outline-2 focus-visible:outline-[#c6e58b] cursor-pointer"
                >
                  <option value="">Auto</option>
                  <option value="en">EN</option>
                  <option value="ta">தமிழ்</option>
                  <option value="tanglish">Tanglish</option>
                </select>

                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="New conversation"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-white/15 text-white/90 hover:text-white transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-[#c6e58b]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleMinimize}
                  title="Minimize"
                  aria-label="Minimize GENESIS AI"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-white/15 text-white/90 hover:text-white transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-[#c6e58b]"
                >
                  <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  title="Close"
                  aria-label="Close GENESIS AI"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-white/15 text-white/90 hover:text-white transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-[#c6e58b]"
                >
                  <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </header>

            {/* Compact Public Beta Scope & Limitations Notice */}
            <div className="shrink-0 px-3.5 py-1.5 bg-[#eef7f0] border-b border-[#d1dfd4] text-[10.5px] leading-snug text-[#274b39]">
              <span className="font-semibold text-[#084c2d]">Public Beta:</span>{" "}
              Helps with WISDO TECH services, scoping, pricing, timelines &amp; contact (EN / தமிழ் / Tanglish). No live web search; personal details stay session-only.
            </div>

            {/* Single Scrollable Transcript (No nested scrollbars) */}
            <div
              ref={transcriptRef}
              className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 space-y-3 bg-[#fcfdf9]"
              aria-label="Conversation history"
            >
              {isLoadingRuntime && (
                <p className="text-xs text-[#4c6659]">
                  Connecting GENESIS…
                </p>
              )}

              {runtimeError && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900"
                >
                  {runtimeError}
                </div>
              )}

              <ol
                role="log"
                aria-label="Messages"
                aria-live="polite"
                aria-relevant="additions"
                className="space-y-3 list-none m-0 p-0"
              >
                {messages.map((msg) => {
                  const isAssistant = msg.sender === "assistant";
                  return (
                    <li
                      key={msg.id}
                      lang={
                        msg.language === "tanglish" ? "ta-Latn" : msg.language
                      }
                      className={`flex flex-col gap-1 animate-[fade-in-up_0.2s_ease-out] motion-reduce:animate-none ${
                        isAssistant ? "items-start" : "items-end"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] text-[#4c6659] px-1">
                        <span className="font-semibold">
                          {isAssistant ? "GENESIS AI" : "You"}
                        </span>
                        <time>{msg.time}</time>
                      </div>
                      <div
                        className={`flex items-start gap-2 max-w-[90%] ${
                          isAssistant ? "flex-row" : "flex-row-reverse"
                        }`}
                      >
                        {isAssistant && !assetError && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={GENESIS_ASSETS.avatarImage}
                            alt=""
                            width={28}
                            height={28}
                            className="w-7 h-7 rounded-full object-cover bg-[#d9efdd] border border-[#c4e4cf] shrink-0 mt-0.5"
                          />
                        )}
                        <p
                          className={`m-0 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed px-3.5 py-2.5 ${
                            isAssistant
                              ? "bg-[#eaf6eb] text-[#193129] border border-[#d1dfd4] rounded-2xl rounded-tl-xs"
                              : "bg-[#084c2d] text-white rounded-2xl rounded-tr-xs shadow-xs"
                          }`}
                        >
                          {msg.text}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {isThinking && (
                <p
                  role="status"
                  className="text-xs font-medium text-[#4c6659] px-1"
                >
                  GENESIS is thinking…
                </p>
              )}
            </div>

            {/* Permanently Accessible Composer + Footer */}
            <div className="shrink-0 border-t border-[#d1dfd4] bg-white px-3 pt-2.5 pb-2">
              {validationError && (
                <p role="alert" className="text-xs text-red-700 mb-1.5">
                  {validationError}
                </p>
              )}

              <form
                onSubmit={(e) => void handleSubmit(e)}
                className="flex items-end gap-2"
              >
                <label htmlFor="genesis-chat-input" className="sr-only">
                  Talk to Genesis
                </label>
                <textarea
                  ref={textareaRef}
                  id="genesis-chat-input"
                  rows={1}
                  maxLength={1024}
                  value={draft}
                  onChange={handleDraftChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Talk to Genesis..."
                  autoComplete="off"
                  className="flex-1 min-w-0 max-h-24 resize-none rounded-xl border border-[#9db4a7] focus:border-[#087044] focus:outline-none px-3 py-2 text-[13.5px] text-[#193129] placeholder:text-[#668073] bg-[#fcfdf9]"
                />
                <button
                  type="submit"
                  disabled={isThinking || !draft.trim()}
                  aria-label="Send message"
                  className="inline-flex items-center justify-center min-w-[42px] h-[38px] px-3 rounded-xl bg-[#084c2d] hover:bg-[#087044] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#77a237]"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <footer className="mt-1.5 flex items-center justify-between text-[11px] text-[#4c6659] px-0.5">
                <span>Powered by WISDO</span>
                <span className="text-[10px] text-[#668073]">
                  Public Beta · Session-only
                </span>
              </footer>
            </div>
          </section>
        </div>
      )}

      {/* CLOSED STATE: Small Interactive GENESIS Companion at Bottom-Right */}
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => void handleOpen()}
          onMouseEnter={() => controllerRef.current?.wakeIfSleeping("idle")}
          onFocus={() => controllerRef.current?.wakeIfSleeping("idle")}
          aria-expanded={isOpen}
          aria-controls="genesis-chat-panel"
          aria-label="Open GENESIS AI companion"
          className="pointer-events-auto group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#77a237] select-none"
        >
          <div className="relative flex flex-col items-center">
            <span
              aria-hidden="true"
              className="genesis-companion-aura absolute -bottom-1 w-16 h-6 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.42)_0%,transparent_75%)] blur-xs pointer-events-none"
            />
            {companionState === "sleep" && (
              <span
                aria-hidden="true"
                className="absolute -top-1 right-0 text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-[#fcfdf9] text-[#084c2d] border border-[#084c2d]/20 shadow-2xs"
              >
                Zzz
              </span>
            )}
            {!assetError && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={GENESIS_ASSETS.companionImage}
                alt="GENESIS digital companion"
                width={68}
                height={102}
                decoding="async"
                onError={() => setAssetError(true)}
                className="genesis-companion-art w-[60px] h-[90px] sm:w-[70px] sm:h-[104px] object-contain [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)] group-hover:scale-105 transition-transform duration-300 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            )}
          </div>

          <span className="-mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fcfdf9]/95 group-hover:bg-white backdrop-blur-md border border-[#084c2d]/25 group-hover:border-[#084c2d]/50 shadow-[0_8px_20px_-6px_rgba(8,76,45,0.28)]">
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full ${
                companionState === "sleep"
                  ? "bg-slate-400"
                  : "bg-emerald-500 animate-pulse motion-reduce:animate-none"
              }`}
            />
            <span className="text-[11px] font-bold tracking-wide text-[#084c2d]">
              GENESIS AI
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#084c2d]/10 text-[#084c2d]">
              Public Beta
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

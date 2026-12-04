"use client";

import React, { useEffect, useRef, useState } from "react";
import { Info, Minus, RotateCcw, Send, X } from "lucide-react";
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
import {
  GenesisClosedLauncher,
  GenesisMascotPlatform,
  GenesisWaveform,
  GenesisWelcomeEmblem,
  STATE_DISPLAY_LABELS,
} from "./genesis-visuals";

interface ChatMessage {
  id: number;
  sender: "assistant" | "customer";
  text: string;
  language: GenesisLanguage;
  time: string;
}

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
  const [showDisclosures, setShowDisclosures] = useState(false);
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
  const hasConversationStarted = messages.some((m) => m.sender === "customer");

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
      standbyAfterMs: 28000,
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
        setShowDisclosures(false);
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
    }, 80);
  };

  const handleMinimize = () => {
    setShowDisclosures(false);
    setIsOpen(false);
    controllerRef.current?.onMinimize();
    launcherRef.current?.focus();
  };

  const handleClose = () => {
    if (replyTimerRef.current !== null) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setShowDisclosures(false);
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
    setShowDisclosures(false);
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
    setShowDisclosures(false);
    controllerRef.current?.onSubmit();

    let response: GenesisReply;
    try {
      response = session.reply(draft);
    } catch (problem) {
      if (problem instanceof TypeError) {
        setValidationError(
          "Please enter a valid message up to 1,024 characters."
        );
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
    const delayMs = motionReduced ? 40 : 280;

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

  const iconBtnClass =
    "inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-md hover:bg-[#103E30]/15 text-[#103E30] hover:text-[#071C17] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00C878]";

  return (
    <div
      className="genesis-v2-root genesis-companion-stage fixed bottom-3 left-2.5 right-2.5 md:left-auto md:bottom-5 md:right-5 z-[90] flex flex-col items-end gap-2 pointer-events-none"
      data-state={companionState}
      data-paused={isPaused ? "true" : "false"}
    >
      {/* OPEN STATE: Pearl Titanium Flagship Interface */}
      {isOpen && (
        <div
          id="genesis-companion-dock"
          className="flex items-end justify-end gap-3.5 w-full md:w-auto max-w-full"
        >
          <GenesisMascotPlatform
            companionImage={GENESIS_ASSETS.companionImage}
            companionState={companionState}
            assetError={assetError}
            onAssetError={() => setAssetError(true)}
            onWakeHover={() => controllerRef.current?.onHover(true)}
          />

          <section
            id="genesis-chat-panel"
            role="dialog"
            aria-label="GENESIS AI"
            className="genesis-panel-reveal pointer-events-auto relative w-full md:w-[392px] lg:w-[410px] h-[min(80dvh,560px)] md:h-[min(560px,calc(100dvh-4.5rem))] genesis-shell-titanium p-[1.5px] bg-gradient-to-br from-[#F4F7F5] via-[#BFCBC6] to-[#103E30]/75 shadow-[0_24px_60px_-14px_rgba(7,28,23,0.36)]"
          >
            <div
              aria-hidden="true"
              className="genesis-light-sweep absolute inset-0 z-30 bg-gradient-to-r from-transparent via-[#00C878]/30 to-transparent"
            />

            <div className="relative w-full h-full flex flex-col overflow-hidden genesis-shell-titanium bg-[#F4F7F5]">
              {/* Pearl Titanium Brushed Metallic Header */}
              <header className="shrink-0 bg-gradient-to-r from-[#eef3f0] via-[#e2e9e5] to-[#cfd9d4] border-b border-[#BFCBC6] px-3.5 py-2.5 text-[#071C17]">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#00C878] shrink-0"
                      />
                      <h2 className="font-[family-name:var(--font-orbitron)] text-[11px] sm:text-[13px] font-bold tracking-[0.05em] sm:tracking-[0.11em] text-[#071C17] whitespace-nowrap leading-none">
                        GENESIS AI
                      </h2>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[9px] sm:text-[9.5px] text-[#103E30]">
                      <span className="px-1 sm:px-1.5 py-[1px] rounded-xs bg-[#071C17] text-[#F4F7F5] font-bold uppercase tracking-wider whitespace-nowrap leading-tight">
                        Public Beta
                      </span>
                      <span className="hidden sm:inline font-medium whitespace-nowrap">
                        {STATE_DISPLAY_LABELS[companionState]}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowDisclosures((v) => !v)}
                        aria-expanded={showDisclosures}
                        title="Scope & privacy details"
                        aria-label="Scope and privacy details"
                        className={`${iconBtnClass} ${
                          showDisclosures ? "bg-[#103E30] text-[#F4F7F5]" : ""
                        }`}
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>

                      <label
                        className="sr-only"
                        htmlFor="genesis-language-select"
                      >
                        Conversation language
                      </label>
                      <select
                        id="genesis-language-select"
                        value={selectedLang}
                        onChange={handleLanguageChange}
                        aria-label="Conversation language"
                        className="h-7 px-1 sm:px-1.5 rounded-md bg-white hover:bg-[#F4F7F5] border border-[#BFCBC6] text-[10px] font-semibold text-[#071C17] focus-visible:outline-2 focus-visible:outline-[#00C878] cursor-pointer"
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
                        className={iconBtnClass}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={handleMinimize}
                        title="Minimize"
                        aria-label="Minimize GENESIS AI"
                        className={iconBtnClass}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={handleClose}
                        title="Close"
                        aria-label="Close GENESIS AI"
                        className={iconBtnClass}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {!assetError && (
                      <div className="md:hidden w-8 h-8 rounded-full p-[1.5px] bg-gradient-to-br from-[#071C17] via-[#103E30] to-[#00C878] shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={GENESIS_ASSETS.avatarImage}
                          alt="GENESIS"
                          width={30}
                          height={30}
                          onError={() => setAssetError(true)}
                          className="genesis-companion-art w-full h-full rounded-full object-cover bg-[#F4F7F5]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </header>

              {/* Accessible 1-Click Scope & Privacy Disclosure Popover */}
              {showDisclosures && (
                <div
                  role="region"
                  aria-label="Public Beta Scope and Privacy Disclosures"
                  className="shrink-0 px-3.5 py-2.5 bg-[#103E30] text-[#F4F7F5] border-b border-[#00C878]/40 text-[11px] leading-relaxed"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#00C878] uppercase tracking-wider text-[10px]">
                        Public Beta Capabilities &amp; Privacy
                      </p>
                      <p className="mt-0.5 text-[#F4F7F5]/95">
                        Grounded in approved WISDO TECH services, pricing &amp;
                        project scoping (EN / தமிழ் / Tanglish), plus selected
                        general knowledge &amp; arithmetic. No live web search;
                        personal details stay session-only.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDisclosures(false)}
                      aria-label="Close disclosure notice"
                      className="text-[#BFCBC6] hover:text-white text-xs px-1.5 py-0.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {/* Pearl White Reading Chamber with Subtle Metallic Reticle Border */}
              <div
                ref={transcriptRef}
                className="relative flex-1 min-h-0 overflow-y-auto px-3.5 py-3 bg-[#F4F7F5] text-[#071C17]"
                aria-label="Conversation history"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 border border-[#BFCBC6]/55"
                />

                {isLoadingRuntime && (
                  <p className="text-xs font-medium text-[#103E30]">
                    Initializing GENESIS console…
                  </p>
                )}

                {runtimeError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-2 text-xs text-amber-950 mb-2"
                  >
                    {runtimeError}
                  </div>
                )}

                {/* Immersive Welcome Screen */}
                {!hasConversationStarted && messages.length > 0 && (
                  <div className="genesis-msg-in relative z-10 min-h-full flex flex-col items-center justify-center text-center px-2 py-2">
                    <GenesisWelcomeEmblem />

                    <div className="mt-2.5 flex items-center gap-1.5">
                      <span className="font-[family-name:var(--font-orbitron)] text-[11px] font-bold tracking-[0.2em] uppercase text-[#103E30]">
                        GENESIS AI
                      </span>
                      <span className="text-[#00C878] text-[10px]">●</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#103E30]/80">
                        Public Beta
                      </span>
                    </div>

                    <p
                      lang={
                        messages[0].language === "tanglish"
                          ? "ta-Latn"
                          : messages[0].language
                      }
                      className="mt-2.5 max-w-[320px] text-[13.5px] leading-relaxed font-medium text-[#071C17]"
                    >
                      {messages[0].text}
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowDisclosures((v) => !v)}
                      className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#BFCBC6] bg-white/90 hover:border-[#00C878] text-[10.5px] font-medium text-[#103E30] transition-colors cursor-pointer"
                    >
                      <Info className="w-3 h-3 text-[#00C878]" />
                      <span>Public Beta · Scope &amp; Privacy</span>
                    </button>
                  </div>
                )}

                {/* Active Conversation Stream */}
                {hasConversationStarted && (
                  <ol
                    role="log"
                    aria-label="Messages"
                    aria-live="polite"
                    aria-relevant="additions"
                    className="relative z-10 space-y-3 list-none m-0 p-0"
                  >
                    {messages.map((msg) => {
                      const isAssistant = msg.sender === "assistant";
                      return (
                        <li
                          key={msg.id}
                          lang={
                            msg.language === "tanglish"
                              ? "ta-Latn"
                              : msg.language
                          }
                          className={`genesis-msg-in flex flex-col gap-1 ${
                            isAssistant ? "items-start" : "items-end"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-[10.5px] text-[#103E30]/80 px-1">
                            <span className="font-semibold tracking-wide">
                              {isAssistant ? "GENESIS AI" : "You"}
                            </span>
                            <time>{msg.time}</time>
                          </div>

                          <div
                            className={`flex items-start gap-2 max-w-[92%] ${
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
                                className="w-7 h-7 rounded-full object-cover border border-[#BFCBC6] bg-white shadow-xs shrink-0 mt-0.5"
                              />
                            )}

                            <p
                              className={`m-0 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed px-3.5 py-2.5 ${
                                isAssistant
                                  ? "bg-white border border-[#BFCBC6] border-t-2 border-t-[#103E30] text-[#071C17] rounded-sm shadow-[0_4px_12px_rgba(7,28,23,0.05)]"
                                  : "bg-gradient-to-br from-[#103E30] to-[#071C17] text-[#F4F7F5] border-r-2 border-r-[#00C878] rounded-sm shadow-sm"
                              }`}
                            >
                              {msg.text}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {isThinking && (
                  <div
                    role="status"
                    className="relative z-10 mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#071C17] text-[#F4F7F5] text-[11px] font-medium shadow-sm"
                  >
                    <GenesisWaveform active={true} />
                    <span>GENESIS is synthesizing…</span>
                  </div>
                )}
              </div>

              {/* Brushed Titanium Composer & Preserved Footer */}
              <div className="shrink-0 px-3 pt-2.5 pb-2 bg-gradient-to-t from-[#d5dfda] to-[#eaefec] border-t border-[#BFCBC6] text-[#071C17]">
                {validationError && (
                  <p role="alert" className="text-xs text-red-700 mb-1.5">
                    {validationError}
                  </p>
                )}

                <form
                  onSubmit={(e) => void handleSubmit(e)}
                  className="flex items-end gap-2 p-1.5 rounded-lg bg-white border border-[#BFCBC6] focus-within:border-[#00C878] focus-within:shadow-[0_0_0_2px_rgba(0,200,120,0.2)] transition-all"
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
                    className="flex-1 min-w-0 max-h-24 resize-none border-0 bg-transparent px-2 py-1.5 text-[13.5px] text-[#071C17] placeholder:text-[#103E30]/55 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isThinking || !draft.trim()}
                    aria-label="Send message"
                    className="inline-flex items-center justify-center min-w-[40px] h-[36px] px-3 rounded-md bg-[#071C17] hover:bg-[#103E30] text-[#00C878] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00C878]"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                <footer className="mt-1.5 flex items-center justify-between text-[10.5px] px-0.5 text-[#103E30]">
                  <span className="font-medium tracking-wide">
                    Powered by WISDO
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowDisclosures((v) => !v)}
                    className="text-[10px] underline-offset-2 hover:underline cursor-pointer text-[#103E30]/85"
                  >
                    Session-only · Disclosures
                  </button>
                </footer>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* CLOSED STATE: Pearl Titanium Side-Wing Launcher */}
      {!isOpen && (
        <GenesisClosedLauncher
          companionImage={GENESIS_ASSETS.companionImage}
          companionState={companionState}
          assetError={assetError}
          buttonRef={launcherRef}
          onOpen={() => void handleOpen()}
          onHover={(active) => controllerRef.current?.onHover(active)}
          onFocus={() => controllerRef.current?.onHover(true)}
          onAssetError={() => setAssetError(true)}
        />
      )}
    </div>
  );
}

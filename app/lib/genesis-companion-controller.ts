export type CompanionAnimationState =
  | "idle"
  | "greeting"
  | "listening"
  | "thinking"
  | "responding"
  | "happy"
  | "sleep"
  | "wake-up";

const ROUTE_REACTIONS: Readonly<Record<string, CompanionAnimationState>> = {
  greeting: "greeting",
  thanks: "happy",
  social: "happy",
  math: "happy",
  language: "happy",
  service: "responding",
  requirement: "responding",
  company_knowledge: "responding",
  general_knowledge: "responding",
  business: "responding",
  commercial: "responding",
  business_advice: "responding",
  clarification: "listening",
  follow_up: "listening",
  knowledge_unavailable: "idle",
  unknown_fallback: "idle",
  privacy: "idle",
  closing: "sleep",
};

export interface CompanionControllerOptions {
  sleepAfterMs?: number;
  onStateChange: (state: CompanionAnimationState) => void;
}

export class GenesisCompanionController {
  private state: CompanionAnimationState = "idle";
  private sleepTimer: ReturnType<typeof setTimeout> | null = null;
  private settleTimer: ReturnType<typeof setTimeout> | null = null;
  private paused = false;
  private reducedMotion = false;
  private disposed = false;
  private readonly sleepAfterMs: number;
  private readonly onStateChange: (state: CompanionAnimationState) => void;

  constructor({ sleepAfterMs = 25000, onStateChange }: CompanionControllerOptions) {
    this.sleepAfterMs = sleepAfterMs;
    this.onStateChange = onStateChange;
    this.onStateChange(this.state);
    this.scheduleSleep();
  }

  get currentState(): CompanionAnimationState {
    return this.state;
  }

  private clearTimers() {
    if (this.sleepTimer !== null) {
      clearTimeout(this.sleepTimer);
      this.sleepTimer = null;
    }
    if (this.settleTimer !== null) {
      clearTimeout(this.settleTimer);
      this.settleTimer = null;
    }
  }

  private scheduleSleep() {
    if (this.sleepTimer !== null) {
      clearTimeout(this.sleepTimer);
      this.sleepTimer = null;
    }
    if (this.disposed || this.paused || this.state === "sleep" || this.state === "thinking") {
      return;
    }
    this.sleepTimer = setTimeout(() => {
      if (!this.disposed && !this.paused && this.state === "idle") {
        this.transition("sleep");
      }
    }, this.sleepAfterMs);
  }

  private scheduleSettle(delayMs: number, nextState: CompanionAnimationState = "idle") {
    if (this.settleTimer !== null) {
      clearTimeout(this.settleTimer);
      this.settleTimer = null;
    }
    if (this.disposed) return;
    const effectiveDelay = this.reducedMotion ? 80 : delayMs;
    this.settleTimer = setTimeout(() => {
      if (!this.disposed) {
        this.transition(nextState);
      }
    }, effectiveDelay);
  }

  private transition(next: CompanionAnimationState) {
    if (this.disposed) return;
    if (this.state !== next) {
      this.state = next;
      this.onStateChange(next);
    }
    if (next === "idle") {
      this.scheduleSleep();
    } else if (this.sleepTimer !== null) {
      clearTimeout(this.sleepTimer);
      this.sleepTimer = null;
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      this.clearTimers();
    } else if (this.state === "idle") {
      this.scheduleSleep();
    }
  }

  setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
  }

  wakeIfSleeping(target: CompanionAnimationState = "idle") {
    if (this.state !== "sleep") return;
    this.transition("wake-up");
    this.scheduleSettle(480, target);
  }

  onOpen() {
    this.clearTimers();
    if (this.state === "sleep") {
      this.transition("wake-up");
      this.scheduleSettle(420, "greeting");
      return;
    }
    this.transition("greeting");
    this.scheduleSettle(950, "idle");
  }

  onReset() {
    this.clearTimers();
    this.transition("greeting");
    this.scheduleSettle(900, "idle");
  }

  onDraft(hasText: boolean) {
    if (this.state === "thinking") return;
    if (hasText) {
      this.clearTimers();
      if (this.state === "sleep") {
        this.transition("wake-up");
        this.scheduleSettle(350, "listening");
      } else {
        this.transition("listening");
      }
    } else if (this.state === "listening") {
      this.transition("idle");
    }
  }

  onSubmit() {
    this.clearTimers();
    this.transition("thinking");
  }

  onReply(route: string) {
    this.clearTimers();
    const mapped = ROUTE_REACTIONS[route] ?? "responding";

    if (mapped === "sleep") {
      this.transition("responding");
      this.scheduleSettle(800, "sleep");
      return;
    }

    if (mapped === "happy") {
      this.transition("responding");
      this.scheduleSettle(550, "happy");
      // Return from happy to idle after brief celebration
      setTimeout(() => {
        if (!this.disposed && this.state === "happy") {
          this.transition("idle");
        }
      }, this.reducedMotion ? 200 : 1900);
      return;
    }

    this.transition("responding");
    this.scheduleSettle(950, mapped === "listening" ? "listening" : "idle");
  }

  onMinimize() {
    this.clearTimers();
    this.transition("idle");
  }

  dispose() {
    this.disposed = true;
    this.clearTimers();
  }
}

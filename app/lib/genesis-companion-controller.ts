export type CompanionAnimationState =
  | "idle"
  | "hover"
  | "activation"
  | "listening"
  | "thinking"
  | "responding"
  | "standby"
  | "wake-up";

const ROUTE_REACTIONS: Readonly<Record<string, CompanionAnimationState>> = {
  greeting: "activation",
  thanks: "responding",
  social: "responding",
  math: "responding",
  language: "responding",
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
  closing: "standby",
};

export interface CompanionControllerOptions {
  standbyAfterMs?: number;
  onStateChange: (state: CompanionAnimationState) => void;
}

export class GenesisCompanionController {
  private state: CompanionAnimationState = "idle";
  private standbyTimer: ReturnType<typeof setTimeout> | null = null;
  private settleTimer: ReturnType<typeof setTimeout> | null = null;
  private paused = false;
  private reducedMotion = false;
  private disposed = false;
  private readonly standbyAfterMs: number;
  private readonly onStateChange: (state: CompanionAnimationState) => void;

  constructor({
    standbyAfterMs = 28000,
    onStateChange,
  }: CompanionControllerOptions) {
    this.standbyAfterMs = standbyAfterMs;
    this.onStateChange = onStateChange;
    this.onStateChange(this.state);
    this.scheduleStandby();
  }

  get currentState(): CompanionAnimationState {
    return this.state;
  }

  private clearTimers() {
    if (this.standbyTimer !== null) {
      clearTimeout(this.standbyTimer);
      this.standbyTimer = null;
    }
    if (this.settleTimer !== null) {
      clearTimeout(this.settleTimer);
      this.settleTimer = null;
    }
  }

  private scheduleStandby() {
    if (this.standbyTimer !== null) {
      clearTimeout(this.standbyTimer);
      this.standbyTimer = null;
    }
    if (
      this.disposed ||
      this.paused ||
      this.state === "standby" ||
      this.state === "thinking"
    ) {
      return;
    }
    this.standbyTimer = setTimeout(() => {
      if (!this.disposed && !this.paused && this.state === "idle") {
        this.transition("standby");
      }
    }, this.standbyAfterMs);
  }

  private scheduleSettle(
    delayMs: number,
    nextState: CompanionAnimationState = "idle"
  ) {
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
      this.scheduleStandby();
    } else if (this.standbyTimer !== null) {
      clearTimeout(this.standbyTimer);
      this.standbyTimer = null;
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      this.clearTimers();
    } else if (this.state === "idle") {
      this.scheduleStandby();
    }
  }

  setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
  }

  wakeIfStandby(target: CompanionAnimationState = "idle") {
    if (this.state !== "standby") return;
    this.transition("wake-up");
    this.scheduleSettle(460, target);
  }

  onHover(active: boolean) {
    if (this.state === "thinking" || this.state === "activation" || this.state === "responding") {
      return;
    }
    if (active) {
      this.clearTimers();
      if (this.state === "standby") {
        this.transition("wake-up");
        this.scheduleSettle(380, "hover");
      } else {
        this.transition("hover");
      }
    } else if (this.state === "hover") {
      this.transition("idle");
    }
  }

  onOpen() {
    this.clearTimers();
    if (this.state === "standby") {
      this.transition("wake-up");
      this.scheduleSettle(360, "activation");
      return;
    }
    this.transition("activation");
    this.scheduleSettle(1050, "idle");
  }

  onReset() {
    this.clearTimers();
    this.transition("activation");
    this.scheduleSettle(950, "idle");
  }

  onDraft(hasText: boolean) {
    if (this.state === "thinking") return;
    if (hasText) {
      this.clearTimers();
      if (this.state === "standby") {
        this.transition("wake-up");
        this.scheduleSettle(320, "listening");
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

    if (mapped === "standby") {
      this.transition("responding");
      this.scheduleSettle(850, "standby");
      return;
    }

    this.transition("responding");
    this.scheduleSettle(980, mapped === "listening" ? "listening" : "idle");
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

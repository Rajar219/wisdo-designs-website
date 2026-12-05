export type IntelligenceEngineId =
  | "wisdo-business-doctor-v1"
  | "wisdo-profit-intel-v1";

export type EngineAvailabilityStatus =
  | "unavailable_preview"
  | "deterministic_active_ml_pending"
  | "connected";

export interface EngineHealthCheck {
  engineId: IntelligenceEngineId;
  status: EngineAvailabilityStatus;
  connected: boolean;
  deterministicLayerActive: boolean;
  mlInferenceActive: boolean;
  checkedAtIso: string;
  message: string;
}

export interface IntelligenceRequest<TInput> {
  requestId: string;
  engineId: IntelligenceEngineId;
  workspaceMode: "session_local" | "authenticated";
  consentAccepted: boolean;
  input: TInput;
  clientTimestampIso: string;
}

export interface IntelligenceResponse<TBaseline, TDemoTemplate> {
  contractVersion: "2026.1-preview";
  requestId: string;
  engineId: IntelligenceEngineId;
  status: EngineAvailabilityStatus;
  isLiveAiOutput: boolean;
  disclaimer: string;
  deterministicBaseline: TBaseline;
  demonstrationPreview: TDemoTemplate | null;
  telemetry: {
    executionMode: "local_deterministic_only" | "remote_wisdo_engine";
    latencyMs: number;
    dataTransmittedToServer: false | true;
  };
}

export interface IntelligenceAdapter<TInput, TBaseline, TDemoTemplate> {
  readonly engineId: IntelligenceEngineId;
  checkAvailability(): Promise<EngineHealthCheck>;
  execute(
    request: IntelligenceRequest<TInput>
  ): Promise<IntelligenceResponse<TBaseline, TDemoTemplate>>;
}

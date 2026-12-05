export interface DistributedRateLimitPolicy {
  scope: "anonymous_ip" | "authenticated_user" | "organization";
  requestsPerMinute: number;
  maxConcurrentJobs: number;
  burstAllowance: number;
  backingStore: "redis_sliding_window_required_for_prod";
}

export interface WorkerGatewayPolicy {
  requestTimeoutMs: number;
  maxRetries: number;
  idempotencyHeader: "Idempotency-Key";
  maxQueueDepth: number;
  cacheControlHeader: "private, no-store";
}

export const DEFAULT_GATEWAY_POLICIES: Record<
  "anonymous_free" | "registered_free" | "pro_subscriber" | "business_subscriber",
  DistributedRateLimitPolicy
> = {
  anonymous_free: {
    scope: "anonymous_ip",
    requestsPerMinute: 20,
    maxConcurrentJobs: 1,
    burstAllowance: 3,
    backingStore: "redis_sliding_window_required_for_prod",
  },
  registered_free: {
    scope: "authenticated_user",
    requestsPerMinute: 40,
    maxConcurrentJobs: 2,
    burstAllowance: 5,
    backingStore: "redis_sliding_window_required_for_prod",
  },
  pro_subscriber: {
    scope: "authenticated_user",
    requestsPerMinute: 120,
    maxConcurrentJobs: 5,
    burstAllowance: 15,
    backingStore: "redis_sliding_window_required_for_prod",
  },
  business_subscriber: {
    scope: "organization",
    requestsPerMinute: 300,
    maxConcurrentJobs: 12,
    burstAllowance: 30,
    backingStore: "redis_sliding_window_required_for_prod",
  },
};

export const WORKER_GATEWAY_CONFIG: WorkerGatewayPolicy = {
  requestTimeoutMs: 15_000,
  maxRetries: 1,
  idempotencyHeader: "Idempotency-Key",
  maxQueueDepth: 100,
  cacheControlHeader: "private, no-store",
};

export interface IdempotentDispatchRecord {
  idempotencyKey: string;
  userId: string;
  toolId: string;
  status: "queued" | "running" | "completed" | "failed" | "cancelled";
  createdAtIso: string;
  expiresAtIso: string;
}

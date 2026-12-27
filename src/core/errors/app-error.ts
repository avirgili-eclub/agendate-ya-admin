export const DEFAULT_ERROR_MESSAGE = "Unexpected error";

export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "EMAIL_NOT_VERIFIED"
  | "NOT_FOUND"
  | "PUBLISH_REQUIREMENTS_NOT_MET"
  | "RATE_LIMIT_EXCEEDED"
  | "RESEND_RATE_LIMITED"
  | "BOOKING_CONFLICT"
  | "INVALID_STATE_TRANSITION"
  | "SUBSCRIPTION_LIMIT"
  | "FEATURE_NOT_AVAILABLE"
  | "PAYMENT_REQUIRED"
  | "PLAN_NOT_AVAILABLE"
  | "PROFESSIONAL_LIMIT_REACHED"
  | "USER_LIMIT_REACHED"
  | "PLAN_DOWNGRADE_BLOCKED"
  | "WHATSAPP_NOT_INCLUDED"
  | "WHATSAPP_QUOTA_EXCEEDED"
  | "SLOTS_REQUIRED_FOR_FIXED_PLAN"
  | "SLOTS_NOT_ALLOWED_FOR_FLEXIBLE_PLAN"
  | "SUBSCRIPTION_SLOT_FULL"
  | "SUBSCRIPTION_QUOTA_EXHAUSTED"
  | "NO_RECOVERY_CREDIT"
  | "NO_ACTIVE_SUBSCRIPTION_FOR_CLIENT"
  | "CLIENT_SUBSCRIPTIONS_NOT_ENABLED"
  | "SUBSCRIPTION_NOT_FOUND"
  | "PLAN_HAS_ACTIVE_SUBSCRIPTIONS"
  | "TIER_DOES_NOT_SUPPORT_SUBSCRIPTIONS"
  | "RESOURCE_NOT_ASSIGNED"
  | "RESOURCE_ACCESS_DENIED"
  | "RESOURCE_CALENDAR_NOT_CREATED"
  | "GOOGLE_CALENDAR_NOT_CONNECTED"
  | "GOOGLE_CALENDAR_NEEDS_REAUTH"
  | "WHATSAPP_PROVIDER_PHONE_NUMBER_NOT_PROVISIONED"
  | "WHATSAPP_ALREADY_CONNECTED"
  | "WHATSAPP_NOT_CONFIGURED"
  | "INBOUND_WEBHOOK_REGISTRATION_FAILED"
  | "CALENDAR_SYNC_RATE_LIMITED"
  | "INVALID_PARAMETER"
  | "REQUEST_TIMEOUT"
  | "SERVICE_UNAVAILABLE"
  | "UNKNOWN_ERROR";

export type AppErrorDetail = {
  field?: string;
  message: string;
};

export type AppError = {
  code: AppErrorCode;
  message: string;
  status: number;
  details?: AppErrorDetail[];
  retryAfterSeconds?: number;
};

function normalizeErrorCode(rawCode: string | undefined): AppErrorCode | undefined {
  if (!rawCode) {
    return undefined;
  }

  const normalized = rawCode.toUpperCase().replace(/\s+/g, "_");

  if (normalized.includes("BOOKING_CONFLICT") || normalized.includes("_CONFLICT")) {
    return "BOOKING_CONFLICT";
  }
  if (normalized.includes("INVALID_STATE_TRANSITION")) {
    return "INVALID_STATE_TRANSITION";
  }
  if (normalized.includes("PAYMENT_REQUIRED")) {
    return "PAYMENT_REQUIRED";
  }
  if (normalized.includes("PLAN_NOT_AVAILABLE")) {
    return "PLAN_NOT_AVAILABLE";
  }
  if (normalized.includes("PROFESSIONAL_LIMIT_REACHED")) {
    return "PROFESSIONAL_LIMIT_REACHED";
  }
  if (normalized.includes("USER_LIMIT_REACHED")) {
    return "USER_LIMIT_REACHED";
  }
  if (normalized.includes("PLAN_DOWNGRADE_BLOCKED")) {
    return "PLAN_DOWNGRADE_BLOCKED";
  }
  if (normalized.includes("WHATSAPP_NOT_INCLUDED")) {
    return "WHATSAPP_NOT_INCLUDED";
  }
  if (normalized.includes("WHATSAPP_QUOTA_EXCEEDED")) {
    return "WHATSAPP_QUOTA_EXCEEDED";
  }
  if (normalized.includes("SLOTS_REQUIRED_FOR_FIXED_PLAN")) {
    return "SLOTS_REQUIRED_FOR_FIXED_PLAN";
  }
  if (normalized.includes("SLOTS_NOT_ALLOWED_FOR_FLEXIBLE_PLAN")) {
    return "SLOTS_NOT_ALLOWED_FOR_FLEXIBLE_PLAN";
  }
  if (normalized.includes("SUBSCRIPTION_SLOT_FULL")) {
    return "SUBSCRIPTION_SLOT_FULL";
  }
  if (normalized.includes("NO_RECOVERY_CREDIT")) {
    return "NO_RECOVERY_CREDIT";
  }
  if (normalized.includes("NO_ACTIVE_SUBSCRIPTION_FOR_CLIENT")) {
    return "NO_ACTIVE_SUBSCRIPTION_FOR_CLIENT";
  }
  if (normalized.includes("CLIENT_SUBSCRIPTIONS_NOT_ENABLED")) {
    return "CLIENT_SUBSCRIPTIONS_NOT_ENABLED";
  }
  if (normalized.includes("SUBSCRIPTION_QUOTA_EXHAUSTED")) {
    return "SUBSCRIPTION_QUOTA_EXHAUSTED";
  }
  if (normalized.includes("SUBSCRIPTION_NOT_FOUND")) {
    return "SUBSCRIPTION_NOT_FOUND";
  }
  if (normalized.includes("PLAN_HAS_ACTIVE_SUBSCRIPTIONS")) {
    return "PLAN_HAS_ACTIVE_SUBSCRIPTIONS";
  }
  if (normalized.includes("TIER_DOES_NOT_SUPPORT_SUBSCRIPTIONS")) {
    return "TIER_DOES_NOT_SUPPORT_SUBSCRIPTIONS";
  }
  if (normalized.includes("VALIDATION_ERROR")) {
    return "VALIDATION_ERROR";
  }
  if (normalized.includes("UNAUTHORIZED")) {
    return "UNAUTHORIZED";
  }
  if (normalized.includes("EMAIL_NOT_VERIFIED")) {
    return "EMAIL_NOT_VERIFIED";
  }
  if (normalized.includes("FORBIDDEN")) {
    return "FORBIDDEN";
  }
  if (normalized.includes("NOT_FOUND")) {
    return "NOT_FOUND";
  }
  if (normalized.includes("PUBLISH_REQUIREMENTS_NOT_MET")) {
    return "PUBLISH_REQUIREMENTS_NOT_MET";
  }
  if (normalized.includes("RATE_LIMIT_EXCEEDED") || normalized.includes("TOO_MANY_REQUESTS")) {
    return "RATE_LIMIT_EXCEEDED";
  }
  if (normalized.includes("RESEND_RATE_LIMITED")) {
    return "RESEND_RATE_LIMITED";
  }
  if (normalized.includes("SUBSCRIPTION_LIMIT")) {
    return "SUBSCRIPTION_LIMIT";
  }
  if (normalized.includes("FEATURE_NOT_AVAILABLE")) {
    return "FEATURE_NOT_AVAILABLE";
  }
  if (normalized.includes("RESOURCE_NOT_ASSIGNED")) {
    return "RESOURCE_NOT_ASSIGNED";
  }
  if (normalized.includes("RESOURCE_ACCESS_DENIED")) {
    return "RESOURCE_ACCESS_DENIED";
  }
  if (normalized.includes("RESOURCE_CALENDAR_NOT_CREATED")) {
    return "RESOURCE_CALENDAR_NOT_CREATED";
  }
  if (normalized.includes("GOOGLE_CALENDAR_NOT_CONNECTED")) {
    return "GOOGLE_CALENDAR_NOT_CONNECTED";
  }
  if (normalized.includes("GOOGLE_CALENDAR_NEEDS_REAUTH")) {
    return "GOOGLE_CALENDAR_NEEDS_REAUTH";
  }
  if (normalized.includes("WHATSAPP_ALREADY_CONNECTED")) {
    return "WHATSAPP_ALREADY_CONNECTED";
  }
  if (normalized.includes("WHATSAPP_NOT_CONFIGURED")) {
    return "WHATSAPP_NOT_CONFIGURED";
  }
  if (normalized.includes("INBOUND_WEBHOOK_REGISTRATION_FAILED")) {
    return "INBOUND_WEBHOOK_REGISTRATION_FAILED";
  }
  if (normalized.includes("WHATSAPP_PROVIDER_PHONE_NUMBER_NOT_PROVISIONED")) {
    return "WHATSAPP_PROVIDER_PHONE_NUMBER_NOT_PROVISIONED";
  }
  if (normalized.includes("CALENDAR_SYNC_RATE_LIMITED")) {
    return "CALENDAR_SYNC_RATE_LIMITED";
  }
  if (normalized.includes("INVALID_PARAMETER")) {
    return "INVALID_PARAMETER";
  }
  if (normalized.includes("REQUEST_TIMEOUT")) {
    return "REQUEST_TIMEOUT";
  }
  if (normalized.includes("SERVICE_UNAVAILABLE")) {
    return "SERVICE_UNAVAILABLE";
  }

  return undefined;
}

function normalizeDetails(details: unknown): AppErrorDetail[] | undefined {
  if (!details) {
    return undefined;
  }

  if (Array.isArray(details)) {
    return details
      .filter((item) =>
        (typeof item === "object" && item !== null) ||
        typeof item === "string" ||
        typeof item === "number" ||
        typeof item === "boolean",
      )
      .map((item) => {
        if (
          typeof item === "string" ||
          typeof item === "number" ||
          typeof item === "boolean"
        ) {
          return { message: String(item) };
        }
        const candidate = item as { field?: unknown; message?: unknown };
        return {
          field: typeof candidate.field === "string" ? candidate.field : undefined,
          message: typeof candidate.message === "string" ? candidate.message : "Validation error",
        };
      });
  }

  if (typeof details === "object") {
    return Object.entries(details as Record<string, unknown>)
      .filter(([, message]) =>
        typeof message === "string" ||
        typeof message === "number" ||
        typeof message === "boolean",
      )
      .map(([field, message]) => ({ field, message: String(message) }));
  }

  return undefined;
}

export function toAppError(input: {
  status: number;
  code?: string;
  message?: string;
  details?: unknown;
  retryAfterSeconds?: number;
}): AppError {
  const fallbackByStatus: Record<number, AppErrorCode> = {
    400: "VALIDATION_ERROR",
    401: "UNAUTHORIZED",
    402: "SUBSCRIPTION_LIMIT",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    408: "REQUEST_TIMEOUT",
    409: "BOOKING_CONFLICT",
    502: "SERVICE_UNAVAILABLE",
    422: "INVALID_STATE_TRANSITION",
    429: "RATE_LIMIT_EXCEEDED",
    503: "SERVICE_UNAVAILABLE",
  };

  const code = normalizeErrorCode(input.code) ?? fallbackByStatus[input.status] ?? "UNKNOWN_ERROR";

  return {
    code,
    message: input.message ?? DEFAULT_ERROR_MESSAGE,
    status: input.status,
    details: normalizeDetails(input.details),
    retryAfterSeconds: input.retryAfterSeconds,
  };
}


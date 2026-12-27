import { DEFAULT_ERROR_MESSAGE, type AppError, type AppErrorCode } from "@/core/errors/app-error";

/** The backend sends a Spanish message with these codes; the text here is only a fallback. */
const BACKEND_MESSAGE_FALLBACKS: Partial<Record<AppErrorCode, string>> = {
  PROFESSIONAL_LIMIT_REACHED:
    "Alcanzaste el límite de profesionales de tu plan. Para agregar más, necesitás un plan superior.",
  USER_LIMIT_REACHED:
    "Alcanzaste el límite de usuarios de tu plan. Para agregar más, necesitás un plan superior.",
  PLAN_DOWNGRADE_BLOCKED:
    "No es posible cambiar de plan porque tenés más profesionales o usuarios activos de los que permite.",
};

/** The backend message of these codes is in English, so it is never shown. */
const LOCAL_MESSAGES: Partial<Record<AppErrorCode, string>> = {
  PLAN_NOT_AVAILABLE: "El plan seleccionado ya no está disponible. Elegí otro.",
  WHATSAPP_NOT_INCLUDED: "Tu plan actual no incluye WhatsApp. Actualizá tu suscripción para activarlo.",
  WHATSAPP_QUOTA_EXCEEDED:
    "Se agotó el cupo de recordatorios de WhatsApp de este mes. El chat y el asistente siguen funcionando.",
};

/** Returns the message of a SaaS plan error, or null when the error is not about the plan. */
export function getPlanErrorMessage(error: Pick<AppError, "code" | "message">): string | null {
  const localMessage = LOCAL_MESSAGES[error.code];
  if (localMessage) {
    return localMessage;
  }

  const fallback = BACKEND_MESSAGE_FALLBACKS[error.code];
  if (!fallback) {
    return null;
  }

  return error.message && error.message !== DEFAULT_ERROR_MESSAGE ? error.message : fallback;
}

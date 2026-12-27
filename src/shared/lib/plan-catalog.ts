/**
 * SaaS plan catalog. Not related to the membership plans that a business sells to its clients.
 *
 * PRO is shown as "Equipo" and ENTERPRISE as "Empresa"; the API codes do not change.
 * Prices and limits are not listed here because the API returns them.
 */
export type KnownPlanCode = "FREE" | "INDIVIDUAL" | "PRO" | "ENTERPRISE";

/** The API may return plans that this version of the app does not know yet. */
export type PlanCode = KnownPlanCode | (string & {});

export type PlanFeature = {
  label: string;
  included: boolean;
  comingSoon?: boolean;
};

type PlanInfo = {
  name: string;
  description: string;
  gradient: string;
  features: PlanFeature[];
};

const UNKNOWN_PLAN_GRADIENT = "from-slate-50 to-slate-100 border-slate-200";

const included = (label: string): PlanFeature => ({ label, included: true });
const notIncluded = (label: string): PlanFeature => ({ label, included: false });

const PLAN_CATALOG: Record<KnownPlanCode, PlanInfo> = {
  FREE: {
    name: "Gratis",
    description: "Empezá sin costo. Ideal para probar la plataforma.",
    gradient: UNKNOWN_PLAN_GRADIENT,
    features: [
      included("Plataforma administrativa"),
      included("Base de clientes"),
      included("Sitio de reservas"),
      included("Recordatorios por email"),
      notIncluded("WhatsApp"),
      notIncluded("Google Calendar"),
      notIncluded("Branding personalizado"),
      notIncluded("Membresías"),
      notIncluded("Panel de métricas"),
    ],
  },
  INDIVIDUAL: {
    name: "Individual",
    description: "Para quienes trabajan solos: asistente de WhatsApp, recordatorios y Google Calendar.",
    gradient: "from-blue-50 to-indigo-50 border-blue-200",
    features: [
      included("Asistente IA de WhatsApp"),
      included("Recordatorios por email y WhatsApp"),
      included("Google Calendar"),
      included("Plataforma administrativa"),
      included("Base de clientes"),
      included("Sitio de reservas"),
      included("Branding personalizado"),
      included("Reportes básicos de reservas"),
      included("Soporte por email"),
      notIncluded("Membresías"),
      notIncluded("Panel de métricas"),
    ],
  },
  PRO: {
    name: "Equipo",
    description: "Todo lo de Individual, más agenda avanzada, reportes de desempeño y membresías.",
    gradient: "from-violet-50 to-purple-50 border-violet-200",
    features: [
      included("Todo lo de Individual"),
      included("Agenda avanzada"),
      included("Reportes de desempeño"),
      included("Membresías"),
      included("Reseñas de Google"),
      { label: "Pagos anticipados", included: false, comingSoon: true },
      included("Soporte prioritario"),
    ],
  },
  ENTERPRISE: {
    name: "Empresa",
    description: "Todo lo de Equipo, con límites y condiciones según contrato.",
    gradient: "from-amber-50 to-orange-50 border-amber-200",
    features: [
      included("Todo lo de Equipo"),
      included("Límites según contrato"),
    ],
  },
};

const BRANDING_PLANS: readonly PlanCode[] = ["INDIVIDUAL", "PRO", "ENTERPRISE"];

export function normalizePlanCode(code: string | null | undefined): PlanCode {
  return code?.trim().toUpperCase() || "FREE";
}

function findPlan(code: string): PlanInfo | undefined {
  const normalized = normalizePlanCode(code);
  return Object.hasOwn(PLAN_CATALOG, normalized) ? PLAN_CATALOG[normalized as KnownPlanCode] : undefined;
}

/** Visible name of a plan. An unknown plan is shown with its code. */
export function getPlanName(code: string): string {
  return findPlan(code)?.name ?? code;
}

export function getPlanDescription(code: string): string | undefined {
  return findPlan(code)?.description;
}

export function getPlanGradient(code: string): string {
  return findPlan(code)?.gradient ?? UNKNOWN_PLAN_GRADIENT;
}

export function getPlanFeatures(code: string): PlanFeature[] {
  return findPlan(code)?.features ?? [];
}

export function planIncludesBranding(code: string): boolean {
  return BRANDING_PLANS.includes(normalizePlanCode(code));
}

export function formatPlanNames(codes: string[]): string {
  return new Intl.ListFormat("es", { type: "conjunction" }).format(codes.map(getPlanName));
}

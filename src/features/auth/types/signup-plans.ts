import { formatPlanNames, type PlanCode } from "@/shared/lib/plan-catalog";

export type PlanId = PlanCode;

export interface SignupPlansData {
  defaultPlan: PlanId;
  trialDays: number;
  enabledPlans: PlanId[];
  trialEligiblePlans: PlanId[];
}

export function getSignupPlansIntro({ trialDays, trialEligiblePlans }: SignupPlansData): string {
  if (trialEligiblePlans.length === 0) {
    return "Elegí el plan para empezar.";
  }
  const names = formatPlanNames(trialEligiblePlans);
  return trialEligiblePlans.length === 1
    ? `El plan ${names} incluye ${trialDays} días de prueba.`
    : `Los planes ${names} incluyen ${trialDays} días de prueba.`;
}

/** Uses the plan from the URL when signup allows it; any other value falls back to the default plan. */
export function resolveInitialPlan(planParam: string | undefined, plans: SignupPlansData): PlanId {
  const requested = planParam?.trim().toUpperCase();
  return requested && plans.enabledPlans.includes(requested) ? requested : plans.defaultPlan;
}

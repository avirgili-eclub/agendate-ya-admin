import { expect, test, type Page, type Route } from "@playwright/test";

import { seedAuthenticatedSession } from "../helpers/auth-session";

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  "access-control-allow-headers": "authorization,content-type",
  "content-type": "application/json; charset=utf-8",
};

type MockResponse = { status?: number; body: unknown };
type Handler = (request: { method: string; url: URL; body: unknown }) => MockResponse | undefined;

const ok = (data: unknown): MockResponse => ({ body: { data } });
const apiError = (status: number, code: string, message: string, details: unknown = []): MockResponse => ({
  status,
  body: { error: { code, message, details } },
});

const signupPlans = {
  defaultPlan: "FREE",
  trialDays: 30,
  enabledPlans: ["FREE", "INDIVIDUAL", "PRO"],
  trialEligiblePlans: ["INDIVIDUAL", "PRO"],
};

async function fulfill(route: Route, { status = 200, body }: MockResponse) {
  await route.fulfill({ status, headers: corsHeaders, body: JSON.stringify(body) });
}

async function mockApi(page: Page, handler: Handler) {
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }
    const url = new URL(request.url());
    const response = handler({ method: request.method(), url, body: request.postDataJSON() });
    if (response) {
      await fulfill(route, response);
    } else if (url.pathname.endsWith("/auth/signup-plans")) {
      await fulfill(route, ok(signupPlans));
    } else if (url.pathname.endsWith("/admin/notifications")) {
      await fulfill(route, ok({ items: [], total: 0 }));
    } else if (url.pathname.endsWith("/unread-count")) {
      await fulfill(route, ok({ unreadCount: 0 }));
    } else {
      await fulfill(route, ok(null));
    }
  });
}

const planRadio = (page: Page, code: string) => page.locator(`input[name="selected-plan"][value="${code}"]`);

async function goToPlanStep(page: Page, search: string) {
  await page.goto(`/registro${search}`);
  await page.getByPlaceholder("Mi Barbería").fill("Estudio Test");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByPlaceholder("Av. Mariscal Lopez 1234").fill("Calle 1");
  await page.getByPlaceholder("(981) 123 - 456").fill("981123456");
  await page.getByPlaceholder("Juan Perez").fill("Ana Test");
  await page.getByPlaceholder("admin@minegocio.com").fill("ana@example.test");
  await page.getByPlaceholder("Mínimo 8 caracteres").fill("Test12345");
  await page.getByPlaceholder("Confirma tu contraseña").fill("Test12345");
  await page.getByRole("button", { name: "Continuar →" }).click();
  await expect(page.getByRole("button", { name: "Crear cuenta" })).toBeVisible();
}

function unsignedJwt(payload: Record<string, unknown>) {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "none" })}.${encode(payload)}.x`;
}

test.describe("Signup by plan", () => {
  for (const { search, expected } of [
    { search: "?plan=individual", expected: "INDIVIDUAL" },
    { search: "?plan=pro", expected: "PRO" },
    { search: "?plan=basic", expected: "FREE" },
    { search: "?plan=other", expected: "FREE" },
    { search: "", expected: "FREE" },
  ]) {
    test(`registers with ${search || "no plan parameter"}`, async ({ page }) => {
      let registerBody: unknown;
      await mockApi(page, ({ url, body }) => {
        if (!url.pathname.endsWith("/auth/register")) return undefined;
        registerBody = body;
        return ok({ accessToken: unsignedJwt({}), refreshToken: "r", expiresIn: 900, user: { id: "u" } });
      });

      await goToPlanStep(page, search);

      await expect(planRadio(page, expected)).toBeChecked();
      await expect(page.getByRole("alert")).toHaveCount(0);
      for (const name of ["Gratis", "Individual", "Equipo"]) {
        await expect(page.getByText(name, { exact: true })).toBeVisible();
      }
      await expect(page.getByText("Los planes Individual y Equipo incluyen 30 días de prueba.")).toBeVisible();

      await page.getByRole("button", { name: "Crear cuenta" }).click();
      await expect(page.getByText("Revisa tu correo")).toBeVisible();
      expect(registerBody).toMatchObject({ selectedPlan: expected });
    });
  }

  test("shows a plan that the app does not know", async ({ page }) => {
    await mockApi(page, ({ url }) =>
      url.pathname.endsWith("/auth/signup-plans")
        ? ok({ ...signupPlans, enabledPlans: ["FREE", "STARTER"], trialEligiblePlans: [] })
        : undefined,
    );
    await goToPlanStep(page, "?plan=starter");
    await expect(planRadio(page, "STARTER")).toBeChecked();
  });

  test("lets the user choose again after PLAN_NOT_AVAILABLE", async ({ page }) => {
    await mockApi(page, ({ url }) =>
      url.pathname.endsWith("/auth/register")
        ? apiError(400, "PLAN_NOT_AVAILABLE", "Selected tier is not available")
        : undefined,
    );
    await goToPlanStep(page, "?plan=individual");
    await page.getByRole("button", { name: "Crear cuenta" }).click();

    await expect(page.getByRole("alert")).toHaveText("El plan seleccionado ya no está disponible. Elegí otro.");
    await planRadio(page, "PRO").check({ force: true });
    await expect(page.getByRole("alert")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Crear cuenta" })).toBeEnabled();
  });
});

test.describe("Google signup by plan", () => {
  for (const { search, expected } of [
    { search: "?plan=individual", expected: "INDIVIDUAL" },
    { search: "?plan=pro", expected: "PRO" },
    { search: "?plan=basic", expected: "FREE" },
    { search: "", expected: "FREE" },
  ]) {
    test(`keeps ${search || "no plan parameter"} through the redirect`, async ({ page, baseURL }) => {
      await mockApi(page, () => undefined);
      // Same redirect as the backend: frontend base + returnUrl + tokens in the fragment.
      await page.route("**/api/v1/auth/google/login?**", async (route) => {
        const returnUrl = new URL(route.request().url()).searchParams.get("returnUrl") ?? "";
        const token = unsignedJwt({ sub: "u", onboarding_pending: true });
        await route.fulfill({
          status: 302,
          headers: { location: `${baseURL}${returnUrl}#token=${token}&refresh=r&onboarding_pending=true` },
        });
      });

      await page.goto(`/registro${search}`);
      await page.getByPlaceholder("Mi Barbería").fill("Estudio Test");
      await page.getByRole("button", { name: "Continuar", exact: true }).click();
      await page.getByRole("button", { name: "Continuar con Google" }).click();

      await expect(page).toHaveURL(/\/onboarding/);
      await expect(planRadio(page, expected)).toBeChecked();
      await expect(page.getByRole("alert")).toHaveCount(0);
    });
  }

  test("validates the returned plan against the enabled plans", async ({ page }) => {
    await mockApi(page, ({ url }) =>
      url.pathname.endsWith("/auth/signup-plans") ? ok({ ...signupPlans, enabledPlans: ["FREE", "PRO"] }) : undefined,
    );
    await page.goto("/onboarding?plan=individual");
    await expect(planRadio(page, "FREE")).toBeChecked();
  });
});

test.describe("Individual limits", () => {
  const limitDetails = { plan: "INDIVIDUAL", current: 1, max: 1 };

  test("explains why a second user cannot be created", async ({ page }) => {
    const message = "El plan Individual permite hasta 1 usuario. Para agregar más, es necesario un plan superior.";
    await seedAuthenticatedSession(page);
    await mockApi(page, ({ method, url }) => {
      if (url.pathname.endsWith("/users/roles")) return ok(["LOCATION_MANAGER"]);
      if (url.pathname.endsWith("/users")) {
        return method === "POST" ? apiError(402, "USER_LIMIT_REACHED", message, limitDetails) : ok([]);
      }
      if (url.pathname.endsWith("/resources") || url.pathname.endsWith("/locations")) return ok([]);
      return undefined;
    });

    await page.goto("/equipo");
    await page.getByRole("button", { name: "Nuevo Usuario" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.locator("#email").fill("second@example.test");
    await dialog.locator("#name").fill("Second User");
    await expect(dialog.locator("#role")).toHaveValue("LOCATION_MANAGER");
    await dialog.locator("#password").fill("Test12345");
    await dialog.locator("#confirmPassword").fill("Test12345");
    await dialog.locator('button[type="submit"]').click();

    await expect(dialog.getByText(message)).toBeVisible();
  });

  test("explains why a second professional cannot be created or reactivated", async ({ page }) => {
    const message = "El plan Individual permite hasta 1 profesional. Para agregar más, es necesario un plan superior.";
    const location = { id: "loc-1", name: "Sede Test", active: true };
    const resource = { id: "res-1", locationId: "loc-1", resourceType: "PROFESSIONAL", name: "Ana Test", active: false };
    await seedAuthenticatedSession(page);
    await mockApi(page, ({ method, url }) => {
      if (method !== "GET" && url.pathname.includes("/resources")) {
        return apiError(402, "PROFESSIONAL_LIMIT_REACHED", message, limitDetails);
      }
      if (url.pathname.endsWith("/services")) return ok([]);
      if (url.pathname.endsWith("/resources")) return ok([resource]);
      if (url.pathname.endsWith("/locations")) return ok([location]);
      return undefined;
    });

    await page.goto("/equipos");
    await page.getByRole("button", { name: "Activar", exact: true }).click();
    await expect(page.getByText(message).first()).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: "+ Nuevo equipo" }).click();
    const form = page.locator("form").filter({ hasText: "Foto del profesional/equipo" });
    await form.getByLabel("Nombre", { exact: true }).fill("Second Professional");
    await form.locator('button[type="submit"]').click();
    await expect(form.getByText(message)).toBeVisible();
  });
});

const limitOf = (value: number | null) => ({ value, unlimited: value === null });
const usageOf = (used: number, value: number | null) => ({
  used,
  limit: limitOf(value),
  remaining: value === null ? null : Math.max(0, value - used),
  overLimit: value !== null && used > value,
  source: "live",
  reliable: true,
});

type PlanFixture = {
  tier: string;
  displayName: string;
  monthly: number;
  annual: number;
  professionals: number;
  users: number;
  usedUsers?: number;
  bookings: number | null;
  reminders: number;
};

function buildStatus(plan: PlanFixture) {
  const usedUsers = plan.usedUsers ?? 1;
  const users = usageOf(usedUsers, plan.users);
  return {
    tenantId: "tenant-test",
    plan: {
      tier: plan.tier,
      displayName: plan.displayName,
      currency: "PYG",
      billingInterval: "NONE",
      currentPricePYG: 0,
      monthlyPricePYG: plan.monthly,
      annualPricePYG: plan.annual,
      features: [],
    },
    billing: { status: "ACTIVE", billingInterval: null, nextPaymentAt: null, currentPeriodEnd: null },
    usagePeriod: { start: "2026-12-01", end: "2026-12-31" },
    limits: {
      locations: limitOf(1),
      professionals: limitOf(plan.professionals),
      users: limitOf(plan.users),
      bookingsPerMonth: limitOf(plan.bookings),
      whatsAppMessagesPerMonth: limitOf(plan.reminders),
    },
    usage: {
      professionals: usageOf(1, plan.professionals),
      users,
      bookingsCreated: usageOf(10, plan.bookings),
      whatsAppMessagesSent: usageOf(0, plan.reminders),
    },
    actions: {},
    overages: users.overLimit
      ? [{ key: "users", used: usedUsers, limit: users.limit, overBy: 1, message: "users is over the effective limit" }]
      : [],
    warnings:
      plan.professionals === 1
        ? [{ key: "professionals_at_limit", severity: "CRITICAL", used: 1, limit: limitOf(1), percent: 100, message: "" }]
        : [],
  };
}

async function openSubscription(page: Page, tier: string, status: MockResponse) {
  await seedAuthenticatedSession(page);
  await mockApi(page, ({ url }) => {
    if (url.pathname.endsWith("/subscription/status")) return status;
    if (url.pathname.endsWith("/tenant") || url.pathname.endsWith("/tenant/info")) {
      return ok({ id: "tenant-test", name: "Test", subscriptionTier: tier, subscriptionStatus: "active" });
    }
    return undefined;
  });
  await page.goto("/configuracion?tab=subscription");
}

test.describe("Subscription tab", () => {
  const plans: Array<PlanFixture & { texts: Array<string | RegExp> }> = [
    { tier: "FREE", displayName: "Gratis", monthly: 0, annual: 0, professionals: 1, users: 1, bookings: 150, reminders: 0,
      texts: ["150 turnos por mes", "No incluido en tu plan"] },
    { tier: "INDIVIDUAL", displayName: "Individual", monthly: 99000, annual: 990000, professionals: 1, users: 1, bookings: null, reminders: 100,
      texts: [/99\.000 por mes o .*990\.000 por año/, "1 profesional", "Turnos por mes sin límite", "100 recordatorios de WhatsApp por mes"] },
    { tier: "PRO", displayName: "Equipo", monthly: 399000, annual: 3990000, professionals: 10, users: 10, usedUsers: 11, bookings: null, reminders: 250,
      texts: [/399\.000 por mes o .*3\.990\.000 por año/, "10 profesionales", "250 recordatorios de WhatsApp por mes", "Pagos anticipados (próximamente)"] },
    { tier: "ENTERPRISE", displayName: "Empresa", monthly: 0, annual: 0, professionals: 20, users: 20, bookings: null, reminders: 500,
      texts: ["Precio a consultar", "Límites según contrato"] },
    { tier: "STARTER", displayName: "Inicial", monthly: 50000, annual: 500000, professionals: 2, users: 2, bookings: 300, reminders: 10,
      texts: ["2 profesionales", "300 turnos por mes"] },
  ];

  for (const plan of plans) {
    test(`shows ${plan.displayName}`, async ({ page }) => {
      await openSubscription(page, plan.tier, ok(buildStatus(plan)));

      await expect(page.getByRole("heading", { name: plan.displayName, exact: true })).toBeVisible();
      for (const text of plan.texts) {
        await expect(page.getByText(text).first()).toBeVisible();
      }
      await expect(page.getByText("Algunos recursos necesitan atencion.")).toHaveCount(0);
      await expect(page.getByText("Hay limites sobrepasados.")).toHaveCount(0);
    });
  }

  test("shows the plan without limits when the status request fails", async ({ page }) => {
    await openSubscription(page, "PRO", apiError(400, "UNKNOWN", "Failed"));
    await expect(page.getByRole("heading", { name: "Equipo", exact: true })).toBeVisible();
    await expect(page.getByText("Todo lo de Individual")).toBeVisible();
    await expect(page.getByText(/por mes/)).toHaveCount(0);
  });
});

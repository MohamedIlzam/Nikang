import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const API_URL = process.env.E2E_API_URL ?? "http://localhost:8080/api/v1";
const MINIO_URL = process.env.E2E_MINIO_URL ?? "http://localhost:9000";
const MINIO_BUCKET = process.env.E2E_MINIO_BUCKET ?? "nikang-media";
const USER_A_EMAIL = process.env.E2E_USER_A_EMAIL ?? "usera@nikang.local";
const USER_A_PASSWORD = process.env.E2E_USER_A_PASSWORD ?? "";
const USER_B_EMAIL = process.env.E2E_USER_B_EMAIL ?? "userb@nikang.local";
const USER_B_PASSWORD = process.env.E2E_USER_B_PASSWORD ?? "";

const PHOTO_1 = path.join(__dirname, "..", "fixtures", "photo-1.png");

async function signInViaWso2(page: Page, email: string, password: string) {
  await page.goto("/");
  await page.getByRole("button", { name: /sign in/i }).first().click();
  await page.getByRole("link", { name: /sign in with wso2 identity server/i }).click();

  const landedUrl = await Promise.race([
    page.waitForURL(/localhost:9443/, { timeout: 25_000 }).then(() => "wso2"),
    page
      .waitForResponse(
        (res) => res.url().includes("/api/v1/auth/me") && res.status() === 200,
        { timeout: 25_000 }
      )
      .then(() => "sso"),
  ]);

  if (landedUrl === "wso2") {
    const usernameInput = page
      .locator('input[name="usernameUserInput"], input[name="username"], input[type="email"], input[type="text"]')
      .first();
    await usernameInput.waitFor({ state: "visible", timeout: 20_000 });
    await usernameInput.fill(email);

    const passwordInput = page.locator('input[name="password"], input[type="password"]').first();
    if (!(await passwordInput.isVisible().catch(() => false))) {
      await page.locator('button[type="submit"]').first().click();
      await passwordInput.waitFor({ state: "visible", timeout: 10_000 });
    }
    await passwordInput.fill(password);
    await page.locator('button[type="submit"]').first().click();

    const consentBtn = page.getByRole("button", { name: /allow|approve|continue/i }).first();
    try {
      await page.waitForURL(/localhost:3000/, { timeout: 10_000 });
    } catch {
      if (await consentBtn.isVisible().catch(() => false)) {
        await consentBtn.click();
      }
      await page.waitForURL(/localhost:3000/, { timeout: 25_000 });
    }
  }

  await expect
    .poll(
      async () => {
        const res = await page.request.get(`${API_URL}/auth/me`);
        return res.status();
      },
      { timeout: 15_000 }
    )
    .toBe(200);
}

async function getCsrfToken(page: Page): Promise<string | undefined> {
  const cookies = await page.context().cookies();
  return cookies.find((c) => c.name === "XSRF-TOKEN")?.value;
}

test.describe("Marketplace regression suite", () => {
  test.skip(
    !USER_A_PASSWORD || !USER_B_PASSWORD,
    "Set E2E_USER_A_PASSWORD and E2E_USER_B_PASSWORD to run live regression suite."
  );

  test("covers auth config, media privacy, bookmarks, request withdraw/decline, cancellation, wanted offers, SSE reconnect, listing removal, and account switching", async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    const suffix = Date.now().toString().slice(-6);
    const listingTitle = `Reg Desk Lamp ${suffix}`;
    const wantedTitle = `Reg Backpack ${suffix}`;

    const ctxA = await browser.newContext({ ignoreHTTPSErrors: true });
    const ctxB = await browser.newContext({ ignoreHTTPSErrors: true });
    const pageA = await ctxA.newPage();
    const pageB = await ctxB.newPage();

    try {
      // 1. Verify auth config endpoint exposes OIDC & switch-account settings
      const authCfgRes = await pageA.request.get(`${API_URL}/auth/config`);
      expect(authCfgRes.status()).toBe(200);
      const authCfg = (await authCfgRes.json()) as {
        oidcEnabled: boolean;
        loginUrl: string;
        switchAccountUrl: string;
      };
      expect(authCfg.oidcEnabled).toBe(true);
      expect(authCfg.switchAccountUrl).toContain("prompt=login");

      // 2. Sign in both users
      await signInViaWso2(pageA, USER_A_EMAIL, USER_A_PASSWORD);
      await signInViaWso2(pageB, USER_B_EMAIL, USER_B_PASSWORD);

      // 3. Media staging privacy check: presigned staging object MUST NOT be anonymously readable
      const xsrfA = await getCsrfToken(pageA);
      const pngBytes = fs.readFileSync(PHOTO_1);
      const presignRes = await pageA.request.post(`${API_URL}/media/presign`, {
        headers: xsrfA ? { "X-XSRF-TOKEN": xsrfA } : undefined,
        data: {
          contentType: "image/png",
          sizeBytes: pngBytes.byteLength,
          filename: "privacy-probe.png",
        },
      });
      expect(presignRes.status()).toBe(200);
      const presign = (await presignRes.json()) as {
        objectKey: string;
        uploadUrl: string;
        requiredHeaders?: Record<string, string>;
      };
      expect(presign.objectKey.startsWith("staging/")).toBe(true);

      const uploadRes = await fetch(presign.uploadUrl, {
        method: "PUT",
        headers: {
          ...(presign.requiredHeaders ?? {}),
          "Content-Type": "image/png",
        },
        body: pngBytes,
      });
      expect(uploadRes.ok).toBe(true);

      const rawStagingGet = await fetch(`${MINIO_URL}/${MINIO_BUCKET}/${presign.objectKey}`);
      expect([403, 404]).toContain(rawStagingGet.status);

      // 4. Expired listing rejection check: available list never returns past urgentDeadline
      const availRes = await pageB.request.get(`${API_URL}/listings?status=AVAILABLE&size=50`);
      expect(availRes.status()).toBe(200);
      const availBody = (await availRes.json()) as {
        items: Array<{ urgentDeadline?: string | null; status: string }>;
      };
      const nowMs = Date.now();
      expect(Array.isArray(availBody.items)).toBe(true);
      for (const item of availBody.items) {
        if (item.urgentDeadline) {
          expect(Date.parse(item.urgentDeadline)).toBeGreaterThan(nowMs);
        }
      }

      // 5. User A creates a listing with a real photo via UI; verify published URL is public HTTP 200
      await pageA.goto("/give-away");
      await pageA.locator("#give-title").fill(listingTitle);
      await pageA
        .locator("#give-description")
        .fill("Working LED desk lamp for evening study sessions near Kandy.");
      await pageA.locator("#give-town").selectOption("Kandy");
      await pageA.locator("#give-handover").fill("Private Gate 42");
      await pageA.locator("#give-pickup-notes").fill("Weekdays after 5 PM");
      await pageA.locator('input[type="file"]').setInputFiles(PHOTO_1);
      await expect(pageA.getByAltText("photo-1")).toBeVisible({ timeout: 20_000 });
      await pageA.getByRole("button", { name: /publish free item/i }).click();
      await pageA.waitForURL(/\/items\/[0-9a-f-]{36}/, { timeout: 20_000 });
      const listingUrl = pageA.url();
      const listingId = listingUrl.split("/items/")[1].split("?")[0];

      const detailRes = await pageB.request.get(`${API_URL}/listings/${listingId}`);
      expect(detailRes.status()).toBe(200);
      const detail = (await detailRes.json()) as {
        images: Array<{ url: string; objectKey?: string }>;
        status: string;
        privateHandover?: string | null;
      };
      expect(detail.images.length).toBeGreaterThanOrEqual(1);
      expect(detail.images[0].url).toContain("/published/");
      const publishedGet = await fetch(detail.images[0].url);
      expect(publishedGet.status).toBe(200);
      // Before acceptance, private handover details must NOT be exposed to non-owner
      expect(detail.privateHandover ?? null).toBeNull();

      // 6. Bookmark add & remove
      await pageB.goto(listingUrl);
      await pageB.getByRole("button", { name: /save item/i }).first().click();
      await expect
        .poll(async () => {
          const r = await pageB.request.get(`${API_URL}/bookmarks`);
          const ids = (await r.json()) as string[];
          return ids.includes(listingId);
        })
        .toBe(true);
      await pageB.getByRole("button", { name: /remove/i }).first().click();
      await expect
        .poll(async () => {
          const r = await pageB.request.get(`${API_URL}/bookmarks`);
          const ids = (await r.json()) as string[];
          return ids.includes(listingId);
        })
        .toBe(false);

      // 7. Request withdrawal -> listing remains AVAILABLE
      await pageB.locator("#request-note").fill(`Withdraw test ${suffix}`);
      await pageB.getByRole("button", { name: /request this free item/i }).click();
      await expect(pageB.getByText(/request sent/i)).toBeVisible();

      await pageB.goto("/activity?tab=requests");
      await expect(pageB.getByText(listingTitle).first()).toBeVisible();
      await pageB.getByRole("button", { name: /^withdraw$/i }).first().click();
      await expect
        .poll(async () => {
          const r = await pageB.request.get(`${API_URL}/listings/${listingId}`);
          return ((await r.json()) as { status: string }).status;
        })
        .toBe("AVAILABLE");

      // 8. Request rejection (Decline) -> listing remains AVAILABLE
      await pageB.goto(listingUrl);
      await pageB.locator("#request-note").fill(`Decline test ${suffix}`);
      await pageB.getByRole("button", { name: /request this free item/i }).click();
      await expect(pageB.getByText(/request sent/i)).toBeVisible();

      await pageA.goto("/activity?tab=requests");
      await expect(pageA.getByText(listingTitle).first()).toBeVisible();
      await pageA.getByRole("button", { name: /^decline$/i }).first().click();
      await expect
        .poll(async () => {
          const r = await pageB.request.get(`${API_URL}/listings/${listingId}`);
          return ((await r.json()) as { status: string }).status;
        })
        .toBe("AVAILABLE");

      // 9. Accept -> Cancel reservation -> listing returns to AVAILABLE
      await pageB.goto(listingUrl);
      await pageB.locator("#request-note").fill(`Reserve cancel test ${suffix}`);
      await pageB.getByRole("button", { name: /request this free item/i }).click();
      await expect(pageB.getByText(/request sent/i)).toBeVisible();

      await pageA.goto("/activity?tab=requests");
      await expect(pageA.getByText(listingTitle).first()).toBeVisible();
      await pageA.getByRole("button", { name: /accept & reserve/i }).first().click();
      await expect
        .poll(async () => {
          const r = await pageB.request.get(`${API_URL}/listings/${listingId}`);
          return ((await r.json()) as { status: string }).status;
        })
        .toBe("RESERVED");

      await pageA.getByRole("button", { name: /cancel reservation/i }).first().click();
      await expect
        .poll(async () => {
          const r = await pageB.request.get(`${API_URL}/listings/${listingId}`);
          return ((await r.json()) as { status: string }).status;
        })
        .toBe("AVAILABLE");

      // 10. SSE messaging reconnect: reload User A, confirm message 2 arrives live without reload
      await pageA.goto("/messages");
      await pageB.goto("/messages");
      await expect(pageA.getByText(listingTitle).first()).toBeVisible();
      await expect(pageB.getByText(listingTitle).first()).toBeVisible();
      await pageB.getByText(listingTitle).first().click();
      await pageA.getByText(listingTitle).first().click();

      // Simulate reconnect via page reload on receiver
      await pageA.reload();
      await expect(pageA.getByText(listingTitle).first()).toBeVisible();
      await pageA.getByText(listingTitle).first().click();

      const msgAfterReconnect = `Post-reconnect ping ${suffix}`;
      await pageB.locator('textarea, input[type="text"]').last().fill(msgAfterReconnect);
      await pageB.getByRole("button", { name: /send/i }).last().click();
      await expect(pageA.getByText(msgAfterReconnect).first()).toBeVisible({ timeout: 15_000 });

      // 11. Wanted post + Offer Item lifecycle
      await pageB.goto("/wanted?new=1");
      await pageB.locator("#wanted-title").fill(wantedTitle);
      await pageB.locator("textarea").first().fill("Need a light backpack for university classes.");
      await pageB.getByRole("button", { name: /publish request/i }).first().click();
      await expect(pageB.getByText(wantedTitle)).toBeVisible({ timeout: 15_000 });

      await pageA.goto("/wanted");
      const wantedCard = pageA.locator("article, div").filter({ hasText: wantedTitle }).last();
      await wantedCard.getByRole("button", { name: /offer item/i }).first().click();
      await pageA.locator("#offer-item-summary").fill("Clean navy backpack, zippers working.");
      await pageA.getByRole("button", { name: /send free offer/i }).click();
      await expect(pageA.getByText(/offer sent to/i)).toBeVisible({ timeout: 15_000 });

      // 12. Listing removal
      await pageA.goto(listingUrl);
      await pageA.getByRole("button", { name: /^remove$/i }).click();
      await expect
        .poll(async () => {
          const r = await pageA.request.get(`${API_URL}/listings/${listingId}`);
          return ((await r.json()) as { status: string }).status;
        })
        .toBe("REMOVED");

      // 13. Account switching redirects to WSO2 with prompt=login
      await pageA.goto("/activity");
      const switchBtn = pageA.getByRole("button", { name: /switch account/i });
      await expect(switchBtn).toBeVisible();
      const [idpRedirect] = await Promise.all([
        pageA.waitForRequest((req) => req.url().includes("localhost:9443") && req.url().includes("prompt=login"), {
          timeout: 15_000,
        }),
        switchBtn.click(),
      ]);
      expect(idpRedirect.url()).toContain("prompt=login");
    } finally {
      await ctxA.close();
      await ctxB.close();
    }
  });
});

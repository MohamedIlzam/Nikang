import { describe, expect, it } from "vitest";
import { isDemoAuthAllowed } from "@/config/env";
import { CATEGORIES } from "@/data/mockData";
import { CATEGORY_LABELS, COPY, getCategoryLabel } from "@/i18n/translations";

describe("localization completeness and auth production guards", () => {
  it("maintains identical translation keys across English, Sinhala, and Tamil", () => {
    const enKeys = Object.keys(COPY.en).sort();
    expect(Object.keys(COPY.si).sort()).toEqual(enKeys);
    expect(Object.keys(COPY.ta).sort()).toEqual(enKeys);

    for (const locale of ["en", "si", "ta"] as const) {
      for (const key of enKeys) {
        expect(COPY[locale][key as keyof typeof COPY.en].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("provides translated category labels for every category ID in all 3 locales", () => {
    for (const cat of CATEGORIES) {
      expect(getCategoryLabel(cat.id, "en")).toBeTruthy();
      expect(getCategoryLabel(cat.id, "si")).toBeTruthy();
      expect(getCategoryLabel(cat.id, "ta")).toBeTruthy();
      expect(CATEGORY_LABELS.en[cat.id]).toBeTruthy();
    }
  });

  it("disables demo authentication unconditionally when appEnv is production", () => {
    expect(
      isDemoAuthAllowed({
        appEnv: "production",
        dataMode: "mock",
        apiBaseUrl: "http://localhost:8080/api/v1",
        demoAuthFlag: true,
        requestTimeoutMs: 12_000,
      })
    ).toBe(false);

    expect(
      isDemoAuthAllowed({
        appEnv: "development",
        dataMode: "mock",
        apiBaseUrl: "http://localhost:8080/api/v1",
        demoAuthFlag: true,
        requestTimeoutMs: 12_000,
      })
    ).toBe(true);
  });
});

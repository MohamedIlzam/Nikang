import { describe, expect, it } from "vitest";
import { SRI_LANKA_TOWNS } from "@/data/mockData";
import {
  VALIDATION_LIMITS,
  validateChatReply,
  validateDemoSignIn,
  validateImageFile,
  validateItemRequestNote,
  validateListingInput,
  validateOfferInput,
  validateWantedInput,
} from "@/lib/validation/schemas";

describe("validation schemas", () => {
  it("rejects invalid listing inputs including whitespace-only fields, invalid towns, and past deadlines", () => {
    const result = validateListingInput(
      {
        title: "   ",
        description: "short",
        category: "books",
        condition: "GOOD",
        town: "All",
        isUrgent: true,
        deadlineAt: "2020-01-01T00:00:00.000Z",
        pickupNotes: "",
        handoverSpot: "",
        images: [],
      },
      SRI_LANKA_TOWNS
    );

    expect(result.valid).toBe(false);
    expect(result.errors.title).toBeDefined();
    expect(result.errors.description).toBeDefined();
    expect(result.errors.town).toBeDefined();
    expect(result.errors.deadlineAt).toBeDefined();
    expect(result.errors.images).toBeDefined();
  });

  it("validates image format, size, and max image count", () => {
    expect(
      validateImageFile({ name: "photo.jpg", type: "image/jpeg", size: 500_000 }, 0)
    ).toBeNull();
    expect(
      validateImageFile({ name: "anim.gif", type: "image/gif", size: 100_000 }, 0)
    ).toMatch(/Unsupported format/i);
    expect(
      validateImageFile(
        { name: "huge.png", type: "image/png", size: VALIDATION_LIMITS.maxImageBytes + 1 },
        0
      )
    ).toMatch(/5 MB/i);
    expect(
      validateImageFile(
        { name: "extra.webp", type: "image/webp", size: 100_000 },
        VALIDATION_LIMITS.maxImages
      )
    ).toMatch(/up to 5/i);
  });

  it("validates wanted requests, offers, chat replies, request notes, and demo sign-in", () => {
    expect(
      validateWantedInput(
        {
          title: "Study desk",
          category: "furniture",
          description: "Need a sturdy desk for A/L exam revision.",
          town: "Kandy",
          radiusKm: 15,
          neededByLabel: "Flexible timing",
        },
        SRI_LANKA_TOWNS
      ).valid
    ).toBe(true);

    expect(
      validateOfferInput(
        { itemSummary: "  ", town: "All", availability: "x" },
        SRI_LANKA_TOWNS
      ).valid
    ).toBe(false);

    expect(validateChatReply("   ")).toBe("Message cannot be empty.");
    expect(validateChatReply("Can collect at 5pm")).toBeNull();
    expect(validateItemRequestNote("a".repeat(VALIDATION_LIMITS.requestNoteMax + 1))).toBeTruthy();
    expect(validateDemoSignIn("A", "Kandy", SRI_LANKA_TOWNS).valid).toBe(false);
    expect(validateDemoSignIn("Amaya", "Kandy", SRI_LANKA_TOWNS).valid).toBe(true);
  });
});

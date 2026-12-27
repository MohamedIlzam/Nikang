import { isDeadlineExpired } from "@/lib/date";
import type {
  CreateListingInput,
  CreateOfferInput,
  CreateWantedInput,
} from "@/types/marketplace";

/**
 * Centralized frontend validation rules and limits.
 * NOTE: Every constraint here MUST also be independently enforced by the Spring Boot backend.
 */
export const VALIDATION_LIMITS = {
  titleMin: 3,
  titleMax: 90,
  descriptionMin: 10,
  descriptionMax: 1200,
  pickupNotesMax: 400,
  handoverSpotMax: 140,
  requestNoteMax: 400,
  messageMax: 1000,
  maxImages: 5,
  maxImageBytes: 5 * 1024 * 1024, // 5 MB
  allowedImageMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
} as const;

export interface ValidationResult<TField extends string = string> {
  readonly valid: boolean;
  readonly errors: Partial<Record<TField, string>>;
}

export function normalizeText(value: string): string {
  return value.trim();
}

export function validateImageFile(
  file: Pick<File, "type" | "size" | "name">,
  currentCount: number
): string | null {
  if (currentCount >= VALIDATION_LIMITS.maxImages) {
    return `You can attach up to ${VALIDATION_LIMITS.maxImages} photos per listing.`;
  }

  const allowedTypes: readonly string[] = VALIDATION_LIMITS.allowedImageMimeTypes;
  if (!allowedTypes.includes(file.type)) {
    return "Unsupported format. Please upload a JPEG, PNG, or WebP image.";
  }

  if (file.size <= 0) {
    return "The selected image appears to be empty.";
  }

  if (file.size > VALIDATION_LIMITS.maxImageBytes) {
    return "Image exceeds the 5 MB limit. Please choose a smaller photo.";
  }

  return null;
}

export type ListingValidationField =
  | "title"
  | "description"
  | "town"
  | "deadlineAt"
  | "pickupNotes"
  | "handoverSpot"
  | "images";

export function validateListingInput(
  input: CreateListingInput,
  validTowns: readonly string[],
  nowMs: number = Date.now()
): ValidationResult<ListingValidationField> {
  const errors: Partial<Record<ListingValidationField, string>> = {};
  const title = normalizeText(input.title);
  const description = normalizeText(input.description);
  const pickupNotes = normalizeText(input.pickupNotes);
  const handoverSpot = normalizeText(input.handoverSpot);

  if (title.length < VALIDATION_LIMITS.titleMin) {
    errors.title = `Title must be at least ${VALIDATION_LIMITS.titleMin} characters.`;
  } else if (title.length > VALIDATION_LIMITS.titleMax) {
    errors.title = `Title must be ${VALIDATION_LIMITS.titleMax} characters or fewer.`;
  }

  if (description.length < VALIDATION_LIMITS.descriptionMin) {
    errors.description = `Please add at least ${VALIDATION_LIMITS.descriptionMin} characters describing the item condition.`;
  } else if (description.length > VALIDATION_LIMITS.descriptionMax) {
    errors.description = `Description must be ${VALIDATION_LIMITS.descriptionMax} characters or fewer.`;
  }

  if (!validTowns.includes(input.town)) {
    errors.town = "Please select a valid Sri Lankan town from the list.";
  }

  if (input.isUrgent) {
    if (!input.deadlineAt) {
      errors.deadlineAt = "Please select an urgent pickup deadline.";
    } else if (isDeadlineExpired(input.deadlineAt, nowMs)) {
      errors.deadlineAt = "Urgent pickup deadline must be in the future.";
    }
  }

  if (pickupNotes.length > VALIDATION_LIMITS.pickupNotesMax) {
    errors.pickupNotes = `Pickup notes must be ${VALIDATION_LIMITS.pickupNotesMax} characters or fewer.`;
  }

  if (handoverSpot.length > VALIDATION_LIMITS.handoverSpotMax) {
    errors.handoverSpot = `Handover landmark must be ${VALIDATION_LIMITS.handoverSpotMax} characters or fewer.`;
  }

  if (input.images.length === 0) {
    errors.images = "Please choose at least one photo for your listing.";
  } else if (input.images.length > VALIDATION_LIMITS.maxImages) {
    errors.images = `You can upload at most ${VALIDATION_LIMITS.maxImages} photos.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type WantedValidationField =
  | "title"
  | "description"
  | "town"
  | "radiusKm";

export function validateWantedInput(
  input: CreateWantedInput,
  validTowns: readonly string[]
): ValidationResult<WantedValidationField> {
  const errors: Partial<Record<WantedValidationField, string>> = {};
  const title = normalizeText(input.title);
  const description = normalizeText(input.description);

  if (title.length < VALIDATION_LIMITS.titleMin) {
    errors.title = `Title must be at least ${VALIDATION_LIMITS.titleMin} characters.`;
  } else if (title.length > VALIDATION_LIMITS.titleMax) {
    errors.title = `Title must be ${VALIDATION_LIMITS.titleMax} characters or fewer.`;
  }

  if (description.length < VALIDATION_LIMITS.descriptionMin) {
    errors.description = `Please share at least ${VALIDATION_LIMITS.descriptionMin} characters about what you need.`;
  } else if (description.length > VALIDATION_LIMITS.descriptionMax) {
    errors.description = `Description must be ${VALIDATION_LIMITS.descriptionMax} characters or fewer.`;
  }

  if (!validTowns.includes(input.town)) {
    errors.town = "Please select a valid Sri Lankan town from the list.";
  }

  if (!Number.isFinite(input.radiusKm) || input.radiusKm < 1 || input.radiusKm > 200) {
    errors.radiusKm = "Pickup radius must be between 1 km and 200 km.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type OfferValidationField = "itemSummary" | "town" | "availability";

export function validateOfferInput(
  input: CreateOfferInput,
  validTowns: readonly string[]
): ValidationResult<OfferValidationField> {
  const errors: Partial<Record<OfferValidationField, string>> = {};
  const itemSummary = normalizeText(input.itemSummary);
  const availability = normalizeText(input.availability);

  if (itemSummary.length < VALIDATION_LIMITS.titleMin) {
    errors.itemSummary = `Please describe the item (at least ${VALIDATION_LIMITS.titleMin} characters).`;
  } else if (itemSummary.length > 160) {
    errors.itemSummary = "Item summary must be 160 characters or fewer.";
  }

  if (!validTowns.includes(input.town)) {
    errors.town = "Please select a valid town.";
  }

  if (availability.length < 3) {
    errors.availability = "Please mention when the neighbour can collect it.";
  } else if (availability.length > 120) {
    errors.availability = "Availability note must be 120 characters or fewer.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateItemRequestNote(note: string): string | null {
  const trimmed = normalizeText(note);
  if (trimmed.length > VALIDATION_LIMITS.requestNoteMax) {
    return `Pickup note must be ${VALIDATION_LIMITS.requestNoteMax} characters or fewer.`;
  }
  return null;
}

export function validateChatReply(text: string): string | null {
  const trimmed = normalizeText(text);
  if (!trimmed) {
    return "Message cannot be empty.";
  }
  if (trimmed.length > VALIDATION_LIMITS.messageMax) {
    return `Message must be ${VALIDATION_LIMITS.messageMax} characters or fewer.`;
  }
  return null;
}

export function validateDemoSignIn(
  displayName: string,
  town: string,
  validTowns: readonly string[]
): ValidationResult<"name" | "town"> {
  const errors: Partial<Record<"name" | "town", string>> = {};
  const trimmed = normalizeText(displayName);
  if (trimmed.length < 2) {
    errors.name = "Please enter your display name (at least 2 characters).";
  } else if (trimmed.length > 60) {
    errors.name = "Display name must be 60 characters or fewer.";
  }
  if (!validTowns.includes(town)) {
    errors.town = "Please select a valid town.";
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

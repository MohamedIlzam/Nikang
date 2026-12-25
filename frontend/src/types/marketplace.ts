export type LanguageCode = "en" | "si" | "ta";

export type ListingCategory =
  | "electronics"
  | "computers"
  | "furniture"
  | "books"
  | "kitchen"
  | "sports"
  | "repairable"
  | "baby"
  | "clothing"
  | "garden"
  | "tools"
  | "medical"
  | "stationery";

/**
 * UI-only category filter union. "all" is never stored as a database category.
 */
export type CategoryId = "all" | ListingCategory;
export type CategoryFilter = CategoryId;

/**
 * Authoritative listing lifecycle states.
 * Independent from physical condition and urgency deadline.
 */
export type ListingStatus =
  | "DRAFT"
  | "AVAILABLE"
  | "RESERVED"
  | "COLLECTED"
  | "EXPIRED"
  | "REMOVED";

/**
 * Physical item condition, independent from lifecycle status and urgency.
 */
export type ListingCondition = "LIKE_NEW" | "GOOD" | "FAIR" | "REPAIRABLE";

export type WantedStatus = "OPEN" | "FULFILLED" | "EXPIRED" | "REMOVED";

export type ItemRequestStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DECLINED"
  | "CANCELLED";

export type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COLLECTED"
  | "CANCELLED"
  | "EXPIRED";

export type SortOption = "newest" | "nearest" | "urgent";

export type HubTab = "available" | "wanted";

export type RadiusOption = "5" | "15" | "30" | "all";

export type ActivityTab = "saved" | "requests" | "giveaways";

export type MessageFilter = "all" | "request" | "offer";

export type ConversationType = "request" | "offer";

export type DeadlinePreset = "8h" | "24h" | "48h" | "none";

export interface CategoryItem {
  readonly id: CategoryId;
  readonly icon: string;
  readonly featured?: boolean;
}

export interface ListingImage {
  readonly id: string;
  readonly url: string;
  readonly alt: string;
  readonly sortOrder: number;
}

/**
 * Public coarse location visible to unauthenticated visitors.
 */
export interface PublicLocation {
  readonly town: string;
  readonly district: string;
  /** Calculated server-side (PostGIS) relative to the querying location, or null when unknown. */
  readonly distanceKm: number | null;
}

/**
 * Private handover metadata.
 * In production, the backend MUST only return this object to the owner or an accepted requester.
 */
export interface PrivateHandoverDetails {
  readonly pickupNotes: string;
  readonly handoverSpot: string;
}

/**
 * Server-controlled summary of a listing giver or wanted requester.
 * Verification flags MUST be computed and returned by the backend in production.
 */
export interface PublicParticipantSummary {
  readonly id: string;
  readonly displayName: string;
  readonly role: string;
  readonly isVerified: boolean;
}

export interface UserProfile {
  readonly id: string;
  readonly name: string;
  readonly town: string;
  readonly role: string;
  readonly isVerified: boolean;
  readonly isDemo: boolean;
}

/**
 * Backward-compatible alias during incremental migration.
 * @deprecated Prefer UserProfile.
 */
export type DemoUser = UserProfile;

export interface MarketplaceItem {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly category: ListingCategory;
  readonly condition: ListingCondition;
  readonly status: ListingStatus;
  readonly isUrgent: boolean;
  readonly deadlineAt: string | null;
  readonly images: readonly ListingImage[];
  readonly location: PublicLocation;
  readonly privateHandover: PrivateHandoverDetails;
  readonly giver: PublicParticipantSummary;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly isMine?: boolean;
}

export interface WantedRequest {
  readonly id: string;
  readonly title: string;
  readonly category: ListingCategory;
  readonly description: string;
  readonly town: string;
  readonly district: string;
  readonly radiusKm: number;
  readonly requester: PublicParticipantSummary;
  readonly status: WantedStatus;
  readonly neededByAt: string | null;
  readonly neededByLabel: string;
  readonly createdAt: string;
  readonly isMine?: boolean;
}

export interface SearchSuggestion {
  readonly id: string;
  readonly query: string;
  readonly icon: "history" | "trending_up";
}

export interface OfferSubmission {
  readonly id: string;
  readonly requestId: string;
  readonly requestTitle: string;
  readonly itemSummary: string;
  readonly town: string;
  readonly availability: string;
  readonly status: ItemRequestStatus;
  readonly createdAt: string;
}

export interface ItemRequestSubmission {
  readonly id: string;
  readonly itemId: string;
  readonly requesterId: string;
  readonly note: string;
  readonly status: ItemRequestStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface Reservation {
  readonly id: string;
  readonly listingId: string;
  readonly requestId: string;
  readonly requesterId: string;
  readonly giverId: string;
  readonly status: ReservationStatus;
  readonly scheduledAt: string | null;
  readonly expiresAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ActivityMessage {
  readonly id: string;
  readonly listingId: string | null;
  readonly wantedRequestId: string | null;
  readonly counterpartName: string;
  readonly itemTitle: string;
  readonly town: string;
  readonly lastMessage: string;
  readonly lastMessageAt: string;
  readonly participantIds: readonly string[];
  readonly unreadByParticipantIds: readonly string[];
  readonly type: ConversationType;
}

export interface ChatBubble {
  readonly id: string;
  readonly conversationId: string;
  readonly senderId: string;
  readonly sender: "me" | "them";
  readonly text: string;
  readonly createdAt: string;
  readonly readByParticipantIds: readonly string[];
}

/* -------------------------------------------------------------------------- */
/* Create / Update Input DTOs (never accept authoritative IDs from client)    */
/* -------------------------------------------------------------------------- */

export interface CreateListingImageInput {
  readonly url: string;
  readonly alt?: string;
  /** Present in API mode after uploading to presigned S3/MinIO URL. */
  readonly objectKey?: string;
  readonly contentType?: string;
  readonly sizeBytes?: number;
}

export interface CreateListingInput {
  readonly title: string;
  readonly description: string;
  readonly category: ListingCategory;
  readonly condition: ListingCondition;
  readonly town: string;
  readonly isUrgent: boolean;
  readonly deadlineAt: string | null;
  readonly pickupNotes: string;
  readonly handoverSpot: string;
  readonly images: readonly CreateListingImageInput[];
}

export interface CreateWantedInput {
  readonly title: string;
  readonly category: ListingCategory;
  readonly description: string;
  readonly town: string;
  readonly radiusKm: number;
  readonly neededByLabel: string;
  readonly neededByAt?: string | null;
}

export interface CreateOfferInput {
  readonly itemSummary: string;
  readonly town: string;
  readonly availability: string;
}

export interface CreateItemRequestInput {
  readonly itemId: string;
  readonly note: string;
}

export interface TranslatedCopy {
  readonly badgeDesktop: string;
  readonly badgeMobile: string;
  readonly heroTitle: string;
  readonly heroSubtitle: string;
  readonly giveAwayCta: string;
  readonly browseNav: string;
  readonly wantedNav: string;
  readonly activityNav: string;
  readonly messagesNav: string;
  readonly safetyNav: string;
  readonly signIn: string;
  readonly searchPlaceholderDesktop: string;
  readonly searchPlaceholderMobile: string;
  readonly searchButton: string;
  readonly cantFind: string;
  readonly createWantedCta: string;
  readonly exploreCategories: string;
  readonly urgentHeadingPrefix: string;
  readonly urgentSubtitle: string;
  readonly viewAllUrgent: string;
  readonly recentHeading: string;
  readonly recentSubtitle: string;
  readonly wantedHeading: string;
  readonly wantedSubtitle: string;
  readonly postWantedCta: string;
  readonly offerItemCta: string;
  readonly footerTagline: string;
  readonly locationAll: string;
  readonly radiusLabel: string;
  readonly saveItem: string;
  readonly removeSaved: string;
  readonly statusAvailable: string;
  readonly statusReserved: string;
  readonly statusCollected: string;
  readonly statusExpired: string;
  readonly statusRemoved: string;
  readonly statusDraft: string;
  readonly emptyListingsTitle: string;
  readonly emptyListingsBody: string;
  readonly resetFilters: string;
  readonly errorGeneric: string;
  readonly retryAction: string;
  readonly loadingLabel: string;
}

export interface GuidelineItem {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
}

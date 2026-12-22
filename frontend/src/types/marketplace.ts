export type LanguageCode = "en" | "si" | "ta";

export type CategoryId =
  | "all"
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

export type ItemCondition = "Like New" | "Good" | "Fair" | "Repairable";

export type ItemStatus = "available" | "urgent" | "repairable";

export type SortOption = "newest" | "nearest" | "urgent";

export type HubTab = "available" | "wanted";

export type RadiusOption = "5" | "15" | "30" | "all";

export type ActivityTab = "saved" | "requests" | "giveaways" | "messages";

export interface CategoryItem {
  readonly id: CategoryId;
  readonly label: string;
  readonly icon: string;
  readonly featured?: boolean;
}

export interface MarketplaceItem {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly category: Exclude<CategoryId, "all">;
  readonly condition: ItemCondition;
  readonly status: ItemStatus;
  readonly badgeLabel: string;
  readonly imageUrl: string;
  readonly town: string;
  readonly district: string;
  readonly distanceKm: number;
  readonly postedLabel: string;
  readonly postedMinutesAgo: number;
  readonly isUrgent: boolean;
  readonly deadlineLabel?: string;
  readonly deadlineHours?: number;
  readonly giverName: string;
  readonly giverRole: string;
  readonly pickupNotes: string;
  readonly handoverSpot: string;
  readonly isMine?: boolean;
}

export interface WantedRequest {
  readonly id: string;
  readonly title: string;
  readonly category: Exclude<CategoryId, "all">;
  readonly categoryLabel: string;
  readonly description: string;
  readonly town: string;
  readonly radiusKm: number;
  readonly requesterName: string;
  readonly neededBy: string;
  readonly postedLabel: string;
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
  readonly createdAtLabel: string;
}

export interface ItemRequestSubmission {
  readonly itemId: string;
  readonly note: string;
  readonly createdAtLabel: string;
}

export interface ActivityMessage {
  readonly id: string;
  readonly counterpartName: string;
  readonly itemTitle: string;
  readonly town: string;
  readonly lastMessage: string;
  readonly timeLabel: string;
  readonly unread: boolean;
  readonly type: "request" | "offer";
}

export interface DemoUser {
  readonly name: string;
  readonly town: string;
  readonly role: string;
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
}

export interface GuidelineItem {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
}

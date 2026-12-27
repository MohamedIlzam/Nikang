import type {
  CategoryId,
  LanguageCode,
  TranslatedCopy,
} from "@/types/marketplace";

export const LANGUAGE_OPTIONS: readonly {
  readonly code: LanguageCode;
  readonly shortLabel: string;
  readonly fullLabel: string;
}[] = [
  { code: "en", shortLabel: "EN", fullLabel: "English" },
  { code: "si", shortLabel: "සිං", fullLabel: "සිංහල" },
  { code: "ta", shortLabel: "தமிழ்", fullLabel: "தமிழ்" },
];

/**
 * UI strings by locale.
 * Entries marked REVIEW_NATIVE were added during Phase 0 and should be reviewed by native speakers.
 */
export const COPY: Readonly<Record<LanguageCode, TranslatedCopy>> = {
  en: {
    badgeDesktop: "Zero-cost community sharing · No buying, selling, or bidding",
    badgeMobile: "Zero-cost sharing · No money",
    heroTitle: "Share what you don't need. Find what helps today.",
    heroSubtitle:
      "Browse free items offered by neighbours, students, and families across Sri Lanka—or post a wanted request when you can't find what you need.",
    giveAwayCta: "Give Away an Item",
    browseNav: "Browse",
    wantedNav: "Wanted",
    activityNav: "Activity",
    messagesNav: "Messages",
    safetyNav: "Safety",
    signIn: "Sign in",
    searchPlaceholderDesktop:
      "Search Casio calculator, study table, textbooks, rice cooker...",
    searchPlaceholderMobile: "Search calculator, study table...",
    searchButton: "Search",
    cantFind: "Can't find what you need?",
    createWantedCta: "Create a Wanted Request",
    exploreCategories: "Explore categories",
    urgentHeadingPrefix: "Urgent pickups near",
    urgentSubtitle: "Items that need to be collected within 48 hours",
    viewAllUrgent: "View all urgent",
    recentHeading: "Recently added & nearby",
    recentSubtitle: "Available now · Pick up directly from neighbours",
    wantedHeading: "What people in the community are looking for",
    wantedSubtitle:
      "Have one of these at home? Offer it directly to a neighbour who needs it.",
    postWantedCta: "Post a Wanted Request",
    offerItemCta: "Offer Item",
    footerTagline:
      "Community-driven zero-cost sharing. No money, no fees, no commercial listings.",
    locationAll: "All Sri Lanka",
    radiusLabel: "Search radius",
    saveItem: "Save item",
    removeSaved: "Remove from saved",
    statusAvailable: "Available",
    statusReserved: "Reserved",
    statusCollected: "Collected",
    statusExpired: "Expired",
    statusRemoved: "Removed",
    statusDraft: "Draft",
    emptyListingsTitle: "No matching free items",
    emptyListingsBody:
      "Try a different keyword, widen your search radius, or post a wanted request so neighbours know what you need.",
    resetFilters: "Reset filters",
    errorGeneric: "Something went wrong. Please try again.",
    retryAction: "Retry",
    loadingLabel: "Loading...",
  },
  si: {
    badgeDesktop: "මුදල් රහිත ප්‍රජා බෙදාගැනීම · විකිණීම් හෝ ලංසු නැත",
    badgeMobile: "නොමිලේ බෙදාගැනීම · මුදල් නැත",
    heroTitle: "ඔබට අවශ්‍ය නැති දේ බෙදාගන්න. අද උදව්වක් සොයාගන්න.",
    heroSubtitle:
      "ශ්‍රී ලංකාව පුරා අසල්වැසියන් සහ සිසුන් නොමිලේ ලබා දෙන භාණ්ඩ බලන්න—හෝ ඔබට අවශ්‍ය දෙයක් ඉල්ලුම් කරන්න.",
    giveAwayCta: "භාණ්ඩයක් දෙන්න",
    browseNav: "බලන්න", // REVIEW_NATIVE
    wantedNav: "ඉල්ලීම්",
    activityNav: "ක්‍රියාකාරකම්", // REVIEW_NATIVE
    messagesNav: "පණිවිඩ", // REVIEW_NATIVE
    safetyNav: "ආරක්ෂාව", // REVIEW_NATIVE
    signIn: "පිවිසෙන්න",
    searchPlaceholderDesktop:
      "කැල්කියුලේටර්, අධ්‍යයන මේසය, පොත්, රයිස් කුකර් සොයන්න...",
    searchPlaceholderMobile: "කැල්කියුලේටර්, මේසය සොයන්න...",
    searchButton: "සොයන්න",
    cantFind: "ඔබට අවශ්‍ය දේ හමු නොවුණාද?",
    createWantedCta: "ඉල්ලීමක් පළ කරන්න",
    exploreCategories: "ප්‍රවර්ග ගවේෂණය කරන්න",
    urgentHeadingPrefix: "හදිසි එකතු කිරීම් —",
    urgentSubtitle: "පැය 48ක් ඇතුළත ලබාගත යුතු භාණ්ඩ",
    viewAllUrgent: "හදිසි සියල්ල බලන්න",
    recentHeading: "මෑතකදී එක් කළ සහ අවට",
    recentSubtitle: "දැන් ලබාගත හැක · අසල්වැසියන්ගෙන් කෙලින්ම ලබාගන්න",
    wantedHeading: "ප්‍රජාවේ අය සොයන දේවල්",
    wantedSubtitle:
      "මෙයින් එකක් ඔබේ නිවසේ තිබේද? අවශ්‍ය අසල්වැසියෙකුට කෙලින්ම දෙන්න.",
    postWantedCta: "ඉල්ලීමක් පළ කරන්න",
    offerItemCta: "භාණ්ඩය දෙන්න",
    footerTagline:
      "ප්‍රජා මූලික නොමිලේ බෙදාගැනීම. මුදල් නැත, ගාස්තු නැත, වාණිජ දැන්වීම් නැත.",
    locationAll: "ශ්‍රී ලංකාවම", // REVIEW_NATIVE
    radiusLabel: "සෙවුම් දුර", // REVIEW_NATIVE
    saveItem: "සුරකින්න", // REVIEW_NATIVE
    removeSaved: "සුරැකි ලැයිස්තුවෙන් ඉවත් කරන්න", // REVIEW_NATIVE
    statusAvailable: "ලබාගත හැක", // REVIEW_NATIVE
    statusReserved: "වෙන්කර ඇත", // REVIEW_NATIVE
    statusCollected: "ලබාගෙන ඇත", // REVIEW_NATIVE
    statusExpired: "කල් ඉකුත්", // REVIEW_NATIVE
    statusRemoved: "ඉවත් කර ඇත", // REVIEW_NATIVE
    statusDraft: "කෙටුම්පත", // REVIEW_NATIVE
    emptyListingsTitle: "ගැළපෙන නොමිලේ භාණ්ඩ නැත", // REVIEW_NATIVE
    emptyListingsBody:
      "වෙනත් වචනයක් උත්සාහ කරන්න, සෙවුම් දුර වැඩි කරන්න, නැතහොත් ඉල්ලීමක් පළ කරන්න.", // REVIEW_NATIVE
    resetFilters: "පෙරහන් යළි සකසන්න", // REVIEW_NATIVE
    errorGeneric: "දෝෂයක් ඇති විය. කරුණාකර නැවත උත්සාහ කරන්න.", // REVIEW_NATIVE
    retryAction: "නැවත උත්සාහ කරන්න", // REVIEW_NATIVE
    loadingLabel: "පූරණය වෙමින් පවතී...", // REVIEW_NATIVE
  },
  ta: {
    badgeDesktop: "பணமில்லா சமூகப் பகிர்வு · விற்பனையோ ஏலமோ இல்லை",
    badgeMobile: "இலவசப் பகிர்வு · பணமில்லை",
    heroTitle: "தேவையில்லாததைப் பகிருங்கள். இன்று உதவுவதைக் கண்டறியுங்கள்.",
    heroSubtitle:
      "இலங்கை முழுவதும் அயலவர்கள் மற்றும் மாணவர்கள் இலவசமாக வழங்கும் பொருட்களைப் பாருங்கள்—அல்லது தேவையானதைக் கோருங்கள்.",
    giveAwayCta: "பொருளை வழங்குங்கள்",
    browseNav: "பார்க்க", // REVIEW_NATIVE
    wantedNav: "தேவைகள்", // REVIEW_NATIVE
    activityNav: "செயல்பாடு", // REVIEW_NATIVE
    messagesNav: "செய்திகள்", // REVIEW_NATIVE
    safetyNav: "பாதுகாப்பு", // REVIEW_NATIVE
    signIn: "உள்நுழைக",
    searchPlaceholderDesktop:
      "கால்குலேட்டர், படிப்பு மேசை, புத்தகங்கள், ரைஸ் குக்கர் தேடுக...",
    searchPlaceholderMobile: "கால்குலேட்டர், மேசை தேடுக...",
    searchButton: "தேடு",
    cantFind: "தேடியது கிடைக்கவில்லையா?",
    createWantedCta: "தேவைக் கோரிக்கையை உருவாக்குக",
    exploreCategories: "வகைகளைப் பார்க்கவும்",
    urgentHeadingPrefix: "அவசரப் பொருட்கள் —",
    urgentSubtitle: "48 மணி நேரத்திற்குள் சேகரிக்க வேண்டிய பொருட்கள்",
    viewAllUrgent: "அவசர அனைத்தும்",
    recentHeading: "சமீபத்தில் சேர்க்கப்பட்டவை & அருகிலுள்ளவை",
    recentSubtitle: "இப்போது கிடைக்கும் · அயலவர்களிடம் நேரடியாகப் பெறுக",
    wantedHeading: "சமூகத்தினர் தேடும் பொருட்கள்",
    wantedSubtitle:
      "இவற்றில் ஒன்று வீட்டில் உள்ளதா? தேவைப்படும் அயலவருக்கு நேரடியாக வழங்குங்கள்.",
    postWantedCta: "தேவைக் கோரிக்கை இடுக",
    offerItemCta: "பொருள் வழங்க",
    footerTagline:
      "சமூகத்தால் இயக்கப்படும் இலவசப் பகிர்வு. பணம் இல்லை, கட்டணம் இல்லை, வணிக விளம்பரங்கள் இல்லை.",
    locationAll: "இலங்கை முழுவதும்", // REVIEW_NATIVE
    radiusLabel: "தேடல் தூரம்", // REVIEW_NATIVE
    saveItem: "சேமி", // REVIEW_NATIVE
    removeSaved: "சேமித்தவற்றிலிருந்து நீக்கு", // REVIEW_NATIVE
    statusAvailable: "கிடைக்கும்", // REVIEW_NATIVE
    statusReserved: "ஒதுக்கப்பட்டது", // REVIEW_NATIVE
    statusCollected: "பெறப்பட்டது", // REVIEW_NATIVE
    statusExpired: "காலாவதியானது", // REVIEW_NATIVE
    statusRemoved: "நீக்கப்பட்டது", // REVIEW_NATIVE
    statusDraft: "வரைவு", // REVIEW_NATIVE
    emptyListingsTitle: "பொருந்தும் இலவசப் பொருட்கள் இல்லை", // REVIEW_NATIVE
    emptyListingsBody:
      "வேறு வார்த்தையை முயற்சிக்கவும், தூரத்தை அதிகரிக்கவும், அல்லது தேவைக் கோரிக்கையை இடுங்கள்.", // REVIEW_NATIVE
    resetFilters: "வடிகட்டிகளை மீட்டமை", // REVIEW_NATIVE
    errorGeneric: "ஏதோ தவறு நடந்துவிட்டது. மீண்டும் முயற்சிக்கவும்.", // REVIEW_NATIVE
    retryAction: "மீண்டும் முயற்சி", // REVIEW_NATIVE
    loadingLabel: "ஏற்றுகிறது...", // REVIEW_NATIVE
  },
};

export const CATEGORY_LABELS: Readonly<
  Record<LanguageCode, Readonly<Record<CategoryId, string>>>
> = {
  en: {
    all: "All Items",
    electronics: "Electronics",
    computers: "Computers & Accessories",
    furniture: "Furniture",
    books: "Books & Education",
    kitchen: "Home & Kitchen",
    sports: "Sports & Hobbies",
    repairable: "Repairable & Broken",
    baby: "Baby & Children",
    clothing: "Clothing & Footwear",
    garden: "Plants & Garden",
    tools: "Tools & Hardware",
    medical: "Health & Mobility",
    stationery: "Stationery & Art",
  },
  si: {
    all: "සියලු භාණ්ඩ", // REVIEW_NATIVE
    electronics: "ඉලෙක්ට්‍රොනික", // REVIEW_NATIVE
    computers: "පරිගණක සහ උපාංග", // REVIEW_NATIVE
    furniture: "ගෘහ භාණ්ඩ", // REVIEW_NATIVE
    books: "පොත් සහ අධ්‍යාපන", // REVIEW_NATIVE
    kitchen: "නිවස සහ මුළුතැන්ගෙය", // REVIEW_NATIVE
    sports: "ක්‍රීඩා සහ විනෝදාංශ", // REVIEW_NATIVE
    repairable: "අලුත්වැඩියා කළ හැකි", // REVIEW_NATIVE
    baby: "ළදරු සහ ළමා", // REVIEW_NATIVE
    clothing: "ඇඳුම් සහ පාවහන්", // REVIEW_NATIVE
    garden: "පැල සහ ගෙවතු", // REVIEW_NATIVE
    tools: "මෙවලම් සහ දෘඩාංග", // REVIEW_NATIVE
    medical: "සෞඛ්‍ය සහ සංචලතා", // REVIEW_NATIVE
    stationery: "ලිපි ද්‍රව්‍ය සහ කලා", // REVIEW_NATIVE
  },
  ta: {
    all: "அனைத்துப் பொருட்கள்", // REVIEW_NATIVE
    electronics: "மின்னணுவியல்", // REVIEW_NATIVE
    computers: "கணினி & துணைக்கருவிகள்", // REVIEW_NATIVE
    furniture: "தளபாடங்கள்", // REVIEW_NATIVE
    books: "புத்தகங்கள் & கல்வி", // REVIEW_NATIVE
    kitchen: "வீடு & சமையலறை", // REVIEW_NATIVE
    sports: "விளையாட்டு & பொழுதுபோக்கு", // REVIEW_NATIVE
    repairable: "பழுதுபார்க்கக்கூடியவை", // REVIEW_NATIVE
    baby: "குழந்தை & சிறுவர்", // REVIEW_NATIVE
    clothing: "ஆடைகள் & காலணிகள்", // REVIEW_NATIVE
    garden: "செடிகள் & தோட்டம்", // REVIEW_NATIVE
    tools: "கருவிகள் & வன்பொருள்", // REVIEW_NATIVE
    medical: "ஆரோக்கியம் & நடமாட்டம்", // REVIEW_NATIVE
    stationery: "எழுதுபொருள் & கலை", // REVIEW_NATIVE
  },
};

export function getCategoryLabel(
  categoryId: CategoryId,
  language: LanguageCode = "en"
): string {
  return CATEGORY_LABELS[language][categoryId] ?? CATEGORY_LABELS.en[categoryId];
}

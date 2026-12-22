import type {
  ActivityMessage,
  CategoryItem,
  DemoUser,
  GuidelineItem,
  LanguageCode,
  MarketplaceItem,
  RadiusOption,
  SearchSuggestion,
  TranslatedCopy,
  WantedRequest,
} from "@/types/marketplace";

export const BRAND = {
  name: "Nikang",
  taglineDesktop: "100% Free · Sri Lanka",
  taglineMobile: "100% Free",
  footerTitle: "Nikang · Sri Lanka",
  baseAvailableCount: 248,
  baseWantedCount: 42,
} as const;

export const SRI_LANKA_TOWNS: readonly string[] = [
  "Kandy",
  "Colombo",
  "Peradeniya",
  "Malabe",
  "Wattegama",
  "Gampaha",
  "Galle",
  "Jaffna",
  "Kurunegala",
];

export const RADIUS_OPTIONS: readonly {
  readonly value: RadiusOption;
  readonly label: string;
}[] = [
  { value: "5", label: "5 km" },
  { value: "15", label: "15 km" },
  { value: "30", label: "30 km" },
  { value: "all", label: "Islandwide" },
];

export const LANGUAGE_OPTIONS: readonly {
  readonly code: LanguageCode;
  readonly shortLabel: string;
  readonly fullLabel: string;
}[] = [
  { code: "en", shortLabel: "EN", fullLabel: "English" },
  { code: "si", shortLabel: "සිං", fullLabel: "සිංහල" },
  { code: "ta", shortLabel: "தமிழ்", fullLabel: "தமிழ்" },
];

export const COPY: Readonly<Record<LanguageCode, TranslatedCopy>> = {
  en: {
    badgeDesktop: "Zero-cost community sharing · No buying, selling, or bidding",
    badgeMobile: "Zero-cost sharing · No money",
    heroTitle: "Share what you don't need. Find what helps today.",
    heroSubtitle:
      "Browse free items offered by neighbours, students, and families across Sri Lanka—or post a wanted request when you can't find what you need.",
    giveAwayCta: "Give Away an Item",
    browseNav: "Browse Free Items",
    wantedNav: "Wanted Requests",
    activityNav: "My Activity",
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
  },
  si: {
    badgeDesktop: "මුදල් රහිත ප්‍රජා බෙදාගැනීම · විකිණීම් හෝ ලංසු නැත",
    badgeMobile: "නොමිලේ බෙදාගැනීම · මුදල් නැත",
    heroTitle: "ඔබට අවශ්‍ය නැති දේ බෙදාගන්න. අද උදව්වක් සොයාගන්න.",
    heroSubtitle:
      "ශ්‍රී ලංකාව පුරා අසල්වැසියන් සහ සිසුන් නොමිලේ ලබා දෙන භාණ්ඩ බලන්න—හෝ ඔබට අවශ්‍ය දෙයක් ඉල්ලුම් කරන්න.",
    giveAwayCta: "භාණ්ඩයක් දෙන්න",
    browseNav: "නොමිලේ භාණ්ඩ",
    wantedNav: "ඉල්ලීම්",
    activityNav: "මගේ ක්‍රියාකාරකම්",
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
  },
  ta: {
    badgeDesktop: "பணமில்லா சமூகப் பகிர்வு · விற்பனையோ ஏலமோ இல்லை",
    badgeMobile: "இலவசப் பகிர்வு · பணமில்லை",
    heroTitle: "தேவையில்லாததைப் பகிருங்கள். இன்று உதவுவதைக் கண்டறியுங்கள்.",
    heroSubtitle:
      "இலங்கை முழுவதும் அயலவர்கள் மற்றும் மாணவர்கள் இலவசமாக வழங்கும் பொருட்களைப் பாருங்கள்—அல்லது தேவையானதைக் கோருங்கள்.",
    giveAwayCta: "பொருளை வழங்குங்கள்",
    browseNav: "இலவசப் பொருட்கள்",
    wantedNav: "தேவைக் கோரிக்கைகள்",
    activityNav: "எனது செயல்பாடு",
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
  },
};

export const CATEGORIES: readonly CategoryItem[] = [
  { id: "all", label: "All Items", icon: "apps", featured: true },
  { id: "electronics", label: "Electronics", icon: "devices", featured: true },
  {
    id: "computers",
    label: "Computers & Accessories",
    icon: "computer",
    featured: true,
  },
  { id: "furniture", label: "Furniture", icon: "chair", featured: true },
  {
    id: "books",
    label: "Books & Education",
    icon: "menu_book",
    featured: true,
  },
  {
    id: "kitchen",
    label: "Home & Kitchen",
    icon: "kitchen",
    featured: true,
  },
  {
    id: "sports",
    label: "Sports & Hobbies",
    icon: "pedal_bike",
    featured: true,
  },
  {
    id: "repairable",
    label: "Repairable & Broken",
    icon: "build",
    featured: true,
  },
  { id: "baby", label: "Baby & Children", icon: "child_care" },
  { id: "clothing", label: "Clothing & Footwear", icon: "checkroom" },
  { id: "garden", label: "Plants & Garden", icon: "potted_plant" },
  { id: "tools", label: "Tools & Hardware", icon: "handyman" },
  { id: "medical", label: "Health & Mobility", icon: "medical_services" },
  { id: "stationery", label: "Stationery & Art", icon: "edit" },
];

export const RECENT_SEARCHES: readonly SearchSuggestion[] = [
  { id: "rec-1", query: "Casio scientific calculator", icon: "history" },
  { id: "rec-2", query: "Wooden study table", icon: "history" },
];

export const POPULAR_SEARCHES: readonly SearchSuggestion[] = [
  {
    id: "pop-1",
    query: "University textbooks (Engineering / Science)",
    icon: "trending_up",
  },
  { id: "pop-2", query: "Dell computer monitor", icon: "trending_up" },
];

export const INITIAL_ITEMS: readonly MarketplaceItem[] = [
  {
    id: "urgent-table-fan",
    title: '12" Electric Table Fan (3-Speed)',
    summary: "Good condition · Moving out tomorrow",
    description:
      "Reliable 12-inch table fan with three speed settings and working oscillation. Giving it away because we are moving hostels tomorrow morning. Dust cleaned and tested before listing.",
    category: "electronics",
    condition: "Good",
    status: "urgent",
    badgeLabel: "Collect Today",
    imageUrl: "/images/item_table_fan.jpg",
    town: "Kandy",
    district: "Kandy",
    distanceKm: 1.2,
    postedLabel: "Posted 1h ago",
    postedMinutesAgo: 60,
    isUrgent: true,
    deadlineLabel: "Collect Today",
    deadlineHours: 8,
    giverName: "Tharindu M.",
    giverRole: "University of Peradeniya student",
    pickupNotes: "Available today between 4:00 PM and 8:00 PM near Katugastota Road.",
    handoverSpot: "Public junction outside Katugastota bus stand",
  },
  {
    id: "urgent-study-table",
    title: "Wooden Study Table with Drawer",
    summary: "Sturdy teak · Minor surface scratches",
    description:
      "Solid teak study desk with one smooth-sliding drawer. There are minor pen marks and light scratches on the tabletop, but the frame is completely sturdy. Best collected by tuk-tuk or small van.",
    category: "furniture",
    condition: "Good",
    status: "urgent",
    badgeLabel: "Collect by Dec 24",
    imageUrl: "/images/item_study_table.jpg",
    town: "Peradeniya",
    district: "Kandy",
    distanceKm: 2.5,
    postedLabel: "Posted 3h ago",
    postedMinutesAgo: 180,
    isUrgent: true,
    deadlineLabel: "Collect by Dec 24",
    deadlineHours: 36,
    giverName: "Dilani W.",
    giverRole: "Local family member",
    pickupNotes: "Ground-floor pickup so it is easy to carry out. Please bring someone to help load.",
    handoverSpot: "Peradeniya Galaha Road lane entrance",
  },
  {
    id: "urgent-rice-cooker",
    title: "1.8L Electric Rice Cooker",
    summary: "Working well · Includes inner pot",
    description:
      "Everyday 1.8-litre electric rice cooker with keep-warm mode, original power cord, and clean inner pot. Switched to a larger family cooker so passing this on free to someone who needs it.",
    category: "kitchen",
    condition: "Good",
    status: "urgent",
    badgeLabel: "Collect by Dec 23",
    imageUrl: "/images/item_rice_cooker.jpg",
    town: "Wattegama",
    district: "Kandy",
    distanceKm: 6.4,
    postedLabel: "Posted 4h ago",
    postedMinutesAgo: 240,
    isUrgent: true,
    deadlineLabel: "Collect by Dec 23",
    deadlineHours: 22,
    giverName: "Roshan K.",
    giverRole: "Verified neighbour",
    pickupNotes: "Tested this morning. Ready in a cardboard box for quick pickup.",
    handoverSpot: "Wattegama town clock tower area",
  },
  {
    id: "item-casio-calculator",
    title: "Casio fx-991EX Scientific Calculator",
    summary: "Like New · Posted 45m ago",
    description:
      "Authentic Casio fx-991EX ClassWiz scientific calculator in great working condition with slide cover. Perfect for A/L Combined Maths, Physics, or first-year Engineering exams.",
    category: "books",
    condition: "Like New",
    status: "available",
    badgeLabel: "Free · Available",
    imageUrl: "/images/item_calculator.jpg",
    town: "Peradeniya",
    district: "Kandy",
    distanceKm: 1.8,
    postedLabel: "Posted 45m ago",
    postedMinutesAgo: 45,
    isUrgent: false,
    giverName: "Sasindu R.",
    giverRole: "Engineering graduate",
    pickupNotes: "Happy to hand this over to an A/L or university student after 5:00 PM.",
    handoverSpot: "Peradeniya campus library main steps",
  },
  {
    id: "item-dell-monitor",
    title: 'Used Dell 22" IPS Monitor',
    summary: "Good · VGA & HDMI · 2h ago",
    description:
      "Clean 22-inch Dell IPS monitor with crisp colours, no dead pixels, and adjustable stand. Includes power cable and HDMI lead—ideal for remote work or coding students.",
    category: "computers",
    condition: "Good",
    status: "available",
    badgeLabel: "Free · Available",
    imageUrl: "/images/item_monitor.jpg",
    town: "Colombo",
    district: "Colombo",
    distanceKm: 3.1,
    postedLabel: "Posted 2h ago",
    postedMinutesAgo: 120,
    isUrgent: false,
    giverName: "Achini P.",
    giverRole: "Software engineer",
    pickupNotes: "Available weekday evenings in Colombo 05 near Havelock Town.",
    handoverSpot: "Havelock Town public parking entrance",
  },
  {
    id: "item-textbooks-set",
    title: "Engineering & Physics Textbooks (Set of 5)",
    summary: "Good · Posted 3h ago",
    description:
      "Bundle of five undergraduate textbooks covering Fundamentals of Physics, Electrodynamics, Classical Mechanics, and Engineering Mathematics. Light pencil highlights inside.",
    category: "books",
    condition: "Good",
    status: "available",
    badgeLabel: "Free · Available",
    imageUrl: "/images/item_textbooks.jpg",
    town: "Kandy",
    district: "Kandy",
    distanceKm: 2.0,
    postedLabel: "Posted 3h ago",
    postedMinutesAgo: 180,
    isUrgent: false,
    giverName: "Prof. N. Jayasuriya",
    giverRole: "Retired lecturer",
    pickupNotes: "Best taken together as one study set; bring a sturdy backpack or tote.",
    handoverSpot: "Kandy City Centre front plaza",
  },
  {
    id: "item-office-chair",
    title: "Ergonomic Mesh Office Chair",
    summary: "Fair · Height lever works · 5h ago",
    description:
      "Breathable black mesh desk chair with working gas-lift height lever and rolling castors. Left armrest pad shows minor wear, but the seat and backrest remain supportive.",
    category: "furniture",
    condition: "Fair",
    status: "available",
    badgeLabel: "Free · Available",
    imageUrl: "/images/item_office_chair.jpg",
    town: "Malabe",
    district: "Colombo",
    distanceKm: 4.5,
    postedLabel: "Posted 5h ago",
    postedMinutesAgo: 300,
    isUrgent: false,
    giverName: "Ishara D.",
    giverRole: "SLIIT alumnus",
    pickupNotes: "Fits in the back of a standard car or tuk-tuk. Pickup after 6:00 PM.",
    handoverSpot: "Malabe junction supermarket car park",
  },
  {
    id: "item-mountain-bicycle",
    title: '26" Mountain Bicycle (Needs Brake Cable)',
    summary: "Repairable · Posted 6h ago",
    description:
      "Sturdy 26-inch steel frame mountain bike. Tyres hold air and gears shift cleanly, though the rear brake cable needs replacing before daily riding. Great weekend repair project.",
    category: "repairable",
    condition: "Repairable",
    status: "repairable",
    badgeLabel: "Repairable",
    imageUrl: "/images/item_bicycle.jpg",
    town: "Gampaha",
    district: "Gampaha",
    distanceKm: 5.2,
    postedLabel: "Posted 6h ago",
    postedMinutesAgo: 360,
    isUrgent: false,
    giverName: "Chamara S.",
    giverRole: "Community member",
    pickupNotes: "Please inspect brakes before riding—recommend wheeling or loading into a vehicle.",
    handoverSpot: "Gampaha railway station gate",
  },
  {
    id: "item-teak-desk",
    title: "Compact Teak Study Desk",
    summary: "Good · Posted 9h ago",
    description:
      "Space-saving teak writing desk suitable for smaller boarding rooms or kids' study corners. Finished with a matte coat and easy to carry between two people.",
    category: "furniture",
    condition: "Good",
    status: "available",
    badgeLabel: "Free · Available",
    imageUrl: "/images/item_study_table.jpg",
    town: "Kurunegala",
    district: "Kurunegala",
    distanceKm: 3.4,
    postedLabel: "Posted 9h ago",
    postedMinutesAgo: 540,
    isUrgent: false,
    giverName: "Mahesh L.",
    giverRole: "Local neighbour",
    pickupNotes: "Free any day before 7:00 PM near Colombo Road.",
    handoverSpot: "Kurunegala Lake Round entrance",
  },
  {
    id: "item-singer-fan",
    title: 'Singer 12" Table Fan',
    summary: "Like New · Posted 1d ago",
    description:
      "Quiet Singer 12-inch table fan used for only one semester. Original grille and switch buttons are spotless—ideal for coastal heat or study rooms.",
    category: "electronics",
    condition: "Like New",
    status: "available",
    badgeLabel: "Free · Available",
    imageUrl: "/images/item_table_fan.jpg",
    town: "Galle",
    district: "Galle",
    distanceKm: 4.1,
    postedLabel: "Posted 1d ago",
    postedMinutesAgo: 1440,
    isUrgent: false,
    giverName: "Piumi H.",
    giverRole: "Verified neighbour",
    pickupNotes: "Available weekends in Karapitiya / Galle town.",
    handoverSpot: "Galle town bus terminal side entrance",
  },
  {
    id: "item-abans-cooker",
    title: "Abans 1.8L Rice Cooker",
    summary: "Good · Posted 1d ago",
    description:
      "Dependable Abans 1.8L rice cooker complete with steamer tray and measuring cup. Cleaned thoroughly and ready for another kitchen.",
    category: "kitchen",
    condition: "Good",
    status: "available",
    badgeLabel: "Free · Available",
    imageUrl: "/images/item_rice_cooker.jpg",
    town: "Jaffna",
    district: "Jaffna",
    distanceKm: 2.9,
    postedLabel: "Posted 1d ago",
    postedMinutesAgo: 1560,
    isUrgent: false,
    giverName: "Sivakumar T.",
    giverRole: "Community member",
    pickupNotes: "Morning pickups between 8:00 AM and 11:00 AM near Nallur.",
    handoverSpot: "Nallur Kovil public walkway",
  },
];

export const INITIAL_WANTED_REQUESTS: readonly WantedRequest[] = [
  {
    id: "wanted-study-table",
    title: "Wooden Study Table for University Dorm",
    category: "furniture",
    categoryLabel: "Furniture",
    description:
      "Looking for a sturdy desk for final year thesis work. Any fair condition is fine—I can collect by tuk-tuk.",
    town: "Malabe",
    radiusKm: 10,
    requesterName: "Kavinda P.",
    neededBy: "Needed by Jan 10",
    postedLabel: "Posted 2h ago",
  },
  {
    id: "wanted-calculator",
    title: "Scientific Calculator for A/L Student",
    category: "books",
    categoryLabel: "Books & Education",
    description:
      "Need a working Casio fx-991 or similar scientific calculator for my younger sister's Combined Maths classes.",
    town: "Kandy",
    radiusKm: 15,
    requesterName: "Nimali S.",
    neededBy: "Needed by Jan 05",
    postedLabel: "Posted 5h ago",
  },
  {
    id: "wanted-stroller",
    title: "Foldable Baby Stroller",
    category: "baby",
    categoryLabel: "Baby & Children",
    description:
      "Looking for a clean, working stroller for our 8-month-old. Happy to pass it on again when she outgrows it.",
    town: "Colombo",
    radiusKm: 10,
    requesterName: "Fathima R.",
    neededBy: "Flexible timing",
    postedLabel: "Posted 1d ago",
  },
  {
    id: "wanted-monitor",
    title: "Spare External Monitor for Coding Classes",
    category: "computers",
    categoryLabel: "Computers & Accessories",
    description:
      "Setting up a small weekend computer study corner for O/L students in Peradeniya. Any HDMI or VGA display helps.",
    town: "Peradeniya",
    radiusKm: 15,
    requesterName: "Harsha G.",
    neededBy: "Needed by Jan 15",
    postedLabel: "Posted 1d ago",
  },
  {
    id: "wanted-rice-cooker",
    title: "Small Electric Rice Cooker for Boarding Room",
    category: "kitchen",
    categoryLabel: "Home & Kitchen",
    description:
      "First-year nursing student moving to Kurunegala next week. A small working cooker would save a lot of time.",
    town: "Kurunegala",
    radiusKm: 20,
    requesterName: "Sewwandi N.",
    neededBy: "Needed by Jan 03",
    postedLabel: "Posted 2d ago",
  },
  {
    id: "wanted-repair-bike",
    title: "Repairable Adult Bicycle Frame",
    category: "repairable",
    categoryLabel: "Repairable & Broken",
    description:
      "Happy to fix flat tyres, rusted chains, or cables myself to commute between Galle town and work.",
    town: "Galle",
    radiusKm: 15,
    requesterName: "Nuwan B.",
    neededBy: "Flexible timing",
    postedLabel: "Posted 2d ago",
  },
];

export const INITIAL_SAVED_IDS: readonly string[] = [
  "urgent-table-fan",
  "item-casio-calculator",
  "item-dell-monitor",
];

export const INITIAL_MESSAGES: readonly ActivityMessage[] = [
  {
    id: "msg-1",
    counterpartName: "Tharindu M.",
    itemTitle: '12" Electric Table Fan (3-Speed)',
    town: "Kandy",
    lastMessage: "Yes, it is still available! I can meet near Katugastota at 5:30 PM.",
    timeLabel: "18m ago",
    unread: true,
    type: "request",
  },
  {
    id: "msg-2",
    counterpartName: "Nimali S.",
    itemTitle: "Scientific Calculator for A/L Student",
    town: "Kandy",
    lastMessage: "Thank you so much for reaching out. Would Saturday morning work?",
    timeLabel: "3h ago",
    unread: false,
    type: "offer",
  },
  {
    id: "msg-3",
    counterpartName: "Dilani W.",
    itemTitle: "Wooden Study Table with Drawer",
    town: "Peradeniya",
    lastMessage: "Please bring a tuk-tuk or small van—I'll keep it near the gate.",
    timeLabel: "1d ago",
    unread: false,
    type: "request",
  },
];

export const SAMPLE_ITEM_IMAGES: readonly {
  readonly label: string;
  readonly url: string;
}[] = [
  { label: "Table Fan", url: "/images/item_table_fan.jpg" },
  { label: "Study Table", url: "/images/item_study_table.jpg" },
  { label: "Rice Cooker", url: "/images/item_rice_cooker.jpg" },
  { label: "Calculator", url: "/images/item_calculator.jpg" },
  { label: "IPS Monitor", url: "/images/item_monitor.jpg" },
  { label: "Textbooks", url: "/images/item_textbooks.jpg" },
  { label: "Office Chair", url: "/images/item_office_chair.jpg" },
  { label: "Bicycle", url: "/images/item_bicycle.jpg" },
];

export const DEMO_USERS: readonly DemoUser[] = [
  { name: "Kavindi Silva", town: "Kandy", role: "Community member" },
  { name: "Ashan Fernando", town: "Colombo", role: "Student & sharer" },
  { name: "Meena Rajendran", town: "Jaffna", role: "Local neighbour" },
];

export const SAFETY_GUIDELINES: readonly GuidelineItem[] = [
  {
    icon: "location_on",
    title: "Meet in well-lit public places",
    description:
      "Arrange handovers near familiar landmarks—bus stands, railway gates, campus plazas, or supermarket car parks—especially for first-time exchanges.",
  },
  {
    icon: "group",
    title: "Bring a friend for bulky items",
    description:
      "When collecting desks, chairs, or appliances from a doorway, invite a friend or family member to help inspect and load safely.",
  },
  {
    icon: "verified_user",
    title: "Keep personal info private",
    description:
      "Only share your exact lane or phone number once a pickup time is confirmed in messages. Avoid posting sensitive details in public descriptions.",
  },
  {
    icon: "build",
    title: "Check electrical & repairable items",
    description:
      "Test fans, rice cookers, or monitors safely before use. Always disclose faults honestly when giving away repairable items such as bicycles or tools.",
  },
];

export const COMMUNITY_RULES: readonly GuidelineItem[] = [
  {
    icon: "volunteer_activism",
    title: "Strictly zero money",
    description:
      "Nikang is 100% free. Selling, asking for deposits, bidding, barter trades, or linking to paid shops is not permitted.",
  },
  {
    icon: "schedule",
    title: "Honour pickup commitments",
    description:
      "If your plans change, message the giver early so the item can go to another neighbour—especially for urgent 48-hour pickups.",
  },
  {
    icon: "handshake",
    title: "Pass it on with kindness",
    description:
      "Describe item conditions accurately, treat neighbours respectfully across English, Sinhala, and Tamil, and re-share items once you outgrow them.",
  },
  {
    icon: "campaign",
    title: "Keep Wanted Requests genuine",
    description:
      "Post requests for items you or your family truly need. Clear timing and pickup town help neighbours respond faster.",
  },
];

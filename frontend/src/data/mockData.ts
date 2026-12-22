import { isoFromOffsetMinutes } from "@/lib/date";
import type {
  ActivityMessage,
  CategoryItem,
  ChatBubble,
  GuidelineItem,
  MarketplaceItem,
  RadiusOption,
  Reservation,
  SearchSuggestion,
  UserProfile,
  WantedRequest,
} from "@/types/marketplace";

export { COPY, LANGUAGE_OPTIONS, getCategoryLabel } from "@/i18n/translations";

export const BRAND = {
  name: "Nikang",
  taglineDesktop: "100% Free · Sri Lanka",
  taglineMobile: "100% Free",
  footerTitle: "Nikang · Sri Lanka",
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

export const TOWN_DISTRICTS: Readonly<Record<string, string>> = {
  Kandy: "Kandy",
  Colombo: "Colombo",
  Peradeniya: "Kandy",
  Malabe: "Colombo",
  Wattegama: "Kandy",
  Gampaha: "Gampaha",
  Galle: "Galle",
  Jaffna: "Jaffna",
  Kurunegala: "Kurunegala",
};

export const RADIUS_OPTIONS: readonly {
  readonly value: RadiusOption;
  readonly label: string;
}[] = [
  { value: "5", label: "5 km" },
  { value: "15", label: "15 km" },
  { value: "30", label: "30 km" },
  { value: "all", label: "Islandwide" },
];

export const CATEGORIES: readonly CategoryItem[] = [
  { id: "all", icon: "apps", featured: true },
  { id: "electronics", icon: "devices", featured: true },
  { id: "computers", icon: "computer", featured: true },
  { id: "furniture", icon: "chair", featured: true },
  { id: "books", icon: "menu_book", featured: true },
  { id: "kitchen", icon: "kitchen", featured: true },
  { id: "sports", icon: "pedal_bike", featured: true },
  { id: "repairable", icon: "build", featured: true },
  { id: "baby", icon: "child_care" },
  { id: "clothing", icon: "checkroom" },
  { id: "garden", icon: "potted_plant" },
  { id: "tools", icon: "handyman" },
  { id: "medical", icon: "medical_services" },
  { id: "stationery", icon: "edit" },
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

export const GUEST_PARTICIPANT_ID = "guest-local";

export const DEMO_USERS: readonly UserProfile[] = [
  {
    id: "user-kavindi",
    name: "Kavindi Silva",
    town: "Kandy",
    role: "Community member",
    isVerified: false,
    isDemo: true,
  },
  {
    id: "user-ashan",
    name: "Ashan Fernando",
    town: "Colombo",
    role: "Student & sharer",
    isVerified: false,
    isDemo: true,
  },
  {
    id: "user-meena",
    name: "Meena Rajendran",
    town: "Jaffna",
    role: "Local neighbour",
    isVerified: false,
    isDemo: true,
  },
];

export function createInitialItems(nowMs: number = Date.now()): readonly MarketplaceItem[] {
  const futureHours = (hours: number) =>
    new Date(nowMs + hours * 3_600_000).toISOString();

  return [
    {
      id: "urgent-table-fan",
      title: '12" Electric Table Fan (3-Speed)',
      summary: "Good condition · Moving out tomorrow",
      description:
        "Reliable 12-inch table fan with three speed settings and working oscillation. Giving it away because we are moving hostels tomorrow morning. Dust cleaned and tested before listing.",
      category: "electronics",
      condition: "GOOD",
      status: "AVAILABLE",
      isUrgent: true,
      deadlineAt: futureHours(6),
      images: [
        {
          id: "img-table-fan-1",
          url: "/images/item_table_fan.jpg",
          alt: '12" Electric Table Fan (3-Speed)',
          sortOrder: 0,
        },
      ],
      location: { town: "Kandy", district: "Kandy", distanceKm: 1.2 },
      privateHandover: {
        pickupNotes:
          "Available today between 4:00 PM and 8:00 PM near Katugastota Road.",
        handoverSpot: "Public junction outside Katugastota bus stand",
      },
      giver: {
        id: "member-tharindu",
        displayName: "Tharindu M.",
        role: "University of Peradeniya student",
        isVerified: true,
      },
      createdAt: isoFromOffsetMinutes(60, nowMs),
      updatedAt: isoFromOffsetMinutes(60, nowMs),
    },
    {
      id: "urgent-study-table",
      title: "Wooden Study Table with Drawer",
      summary: "Sturdy teak · Minor surface scratches",
      description:
        "Solid teak study desk with one smooth-sliding drawer. There are minor pen marks and light scratches on the tabletop, but the frame is completely sturdy. Best collected by tuk-tuk or small van.",
      category: "furniture",
      condition: "GOOD",
      status: "AVAILABLE",
      isUrgent: true,
      deadlineAt: futureHours(36),
      images: [
        {
          id: "img-study-table-1",
          url: "/images/item_study_table.jpg",
          alt: "Wooden Study Table with Drawer",
          sortOrder: 0,
        },
      ],
      location: { town: "Peradeniya", district: "Kandy", distanceKm: 2.5 },
      privateHandover: {
        pickupNotes:
          "Ground-floor pickup so it is easy to carry out. Please bring someone to help load.",
        handoverSpot: "Peradeniya Galaha Road lane entrance",
      },
      giver: {
        id: "member-dilani",
        displayName: "Dilani W.",
        role: "Local family member",
        isVerified: true,
      },
      createdAt: isoFromOffsetMinutes(180, nowMs),
      updatedAt: isoFromOffsetMinutes(180, nowMs),
    },
    {
      id: "urgent-rice-cooker",
      title: "1.8L Electric Rice Cooker",
      summary: "Working well · Includes inner pot",
      description:
        "Everyday 1.8-litre electric rice cooker with keep-warm mode, original power cord, and clean inner pot. Switched to a larger family cooker so passing this on free to someone who needs it.",
      category: "kitchen",
      condition: "GOOD",
      status: "AVAILABLE",
      isUrgent: true,
      deadlineAt: futureHours(20),
      images: [
        {
          id: "img-rice-cooker-1",
          url: "/images/item_rice_cooker.jpg",
          alt: "1.8L Electric Rice Cooker",
          sortOrder: 0,
        },
      ],
      location: { town: "Wattegama", district: "Kandy", distanceKm: 6.4 },
      privateHandover: {
        pickupNotes:
          "Tested this morning. Ready in a cardboard box for quick pickup.",
        handoverSpot: "Wattegama town clock tower area",
      },
      giver: {
        id: "member-roshan",
        displayName: "Roshan K.",
        role: "Verified neighbour",
        isVerified: true,
      },
      createdAt: isoFromOffsetMinutes(240, nowMs),
      updatedAt: isoFromOffsetMinutes(240, nowMs),
    },
    {
      id: "item-casio-calculator",
      title: "Casio fx-991EX Scientific Calculator",
      summary: "Like New · Ideal for A/L & Engineering",
      description:
        "Authentic Casio fx-991EX ClassWiz scientific calculator in great working condition with slide cover. Perfect for A/L Combined Maths, Physics, or first-year Engineering exams.",
      category: "books",
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-calculator-1",
          url: "/images/item_calculator.jpg",
          alt: "Casio fx-991EX Scientific Calculator",
          sortOrder: 0,
        },
      ],
      location: { town: "Peradeniya", district: "Kandy", distanceKm: 1.8 },
      privateHandover: {
        pickupNotes:
          "Happy to hand this over to an A/L or university student after 5:00 PM.",
        handoverSpot: "Peradeniya campus library main steps",
      },
      giver: {
        id: "member-sasindu",
        displayName: "Sasindu R.",
        role: "Engineering graduate",
        isVerified: true,
      },
      createdAt: isoFromOffsetMinutes(45, nowMs),
      updatedAt: isoFromOffsetMinutes(45, nowMs),
    },
    {
      id: "item-dell-monitor",
      title: 'Used Dell 22" IPS Monitor',
      summary: "Good · VGA & HDMI included",
      description:
        "Clean 22-inch Dell IPS monitor with crisp colours, no dead pixels, and adjustable stand. Includes power cable and HDMI lead—ideal for remote work or coding students.",
      category: "computers",
      condition: "GOOD",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-monitor-1",
          url: "/images/item_monitor.jpg",
          alt: 'Used Dell 22" IPS Monitor',
          sortOrder: 0,
        },
      ],
      location: { town: "Colombo", district: "Colombo", distanceKm: 3.1 },
      privateHandover: {
        pickupNotes: "Available weekday evenings in Colombo 05 near Havelock Town.",
        handoverSpot: "Havelock Town public parking entrance",
      },
      giver: {
        id: "member-achini",
        displayName: "Achini P.",
        role: "Software engineer",
        isVerified: true,
      },
      createdAt: isoFromOffsetMinutes(120, nowMs),
      updatedAt: isoFromOffsetMinutes(120, nowMs),
    },
    {
      id: "item-textbooks-set",
      title: "Engineering & Physics Textbooks (Set of 5)",
      summary: "Good · Complete semester study bundle",
      description:
        "Bundle of five undergraduate textbooks covering Fundamentals of Physics, Electrodynamics, Classical Mechanics, and Engineering Mathematics. Light pencil highlights inside.",
      category: "books",
      condition: "GOOD",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-textbooks-1",
          url: "/images/item_textbooks.jpg",
          alt: "Engineering & Physics Textbooks (Set of 5)",
          sortOrder: 0,
        },
      ],
      location: { town: "Kandy", district: "Kandy", distanceKm: 2.0 },
      privateHandover: {
        pickupNotes:
          "Best taken together as one study set; bring a sturdy backpack or tote.",
        handoverSpot: "Kandy City Centre front plaza",
      },
      giver: {
        id: "member-jayasuriya",
        displayName: "Prof. N. Jayasuriya",
        role: "Retired lecturer",
        isVerified: true,
      },
      createdAt: isoFromOffsetMinutes(180, nowMs),
      updatedAt: isoFromOffsetMinutes(180, nowMs),
    },
    {
      id: "item-office-chair",
      title: "Ergonomic Mesh Office Chair",
      summary: "Fair · Height lever works",
      description:
        "Breathable black mesh desk chair with working gas-lift height lever and rolling castors. Left armrest pad shows minor wear, but the seat and backrest remain supportive.",
      category: "furniture",
      condition: "FAIR",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-chair-1",
          url: "/images/item_office_chair.jpg",
          alt: "Ergonomic Mesh Office Chair",
          sortOrder: 0,
        },
      ],
      location: { town: "Malabe", district: "Colombo", distanceKm: 4.5 },
      privateHandover: {
        pickupNotes:
          "Fits in the back of a standard car or tuk-tuk. Pickup after 6:00 PM.",
        handoverSpot: "Malabe junction supermarket car park",
      },
      giver: {
        id: "member-ishara",
        displayName: "Ishara D.",
        role: "SLIIT alumnus",
        isVerified: false,
      },
      createdAt: isoFromOffsetMinutes(300, nowMs),
      updatedAt: isoFromOffsetMinutes(300, nowMs),
    },
    {
      id: "item-mountain-bicycle",
      title: '26" Mountain Bicycle (Needs Brake Cable)',
      summary: "Repairable · Tyres hold air",
      description:
        "Sturdy 26-inch steel frame mountain bike. Tyres hold air and gears shift cleanly, though the rear brake cable needs replacing before daily riding. Great weekend repair project.",
      category: "repairable",
      condition: "REPAIRABLE",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-bicycle-1",
          url: "/images/item_bicycle.jpg",
          alt: '26" Mountain Bicycle (Needs Brake Cable)',
          sortOrder: 0,
        },
      ],
      location: { town: "Gampaha", district: "Gampaha", distanceKm: 5.2 },
      privateHandover: {
        pickupNotes:
          "Please inspect brakes before riding—recommend wheeling or loading into a vehicle.",
        handoverSpot: "Gampaha railway station gate",
      },
      giver: {
        id: "member-chamara",
        displayName: "Chamara S.",
        role: "Community member",
        isVerified: false,
      },
      createdAt: isoFromOffsetMinutes(360, nowMs),
      updatedAt: isoFromOffsetMinutes(360, nowMs),
    },
    {
      id: "item-teak-desk",
      title: "Compact Teak Study Desk",
      summary: "Good · Space-saving size",
      description:
        "Space-saving teak writing desk suitable for smaller boarding rooms or kids' study corners. Finished with a matte coat and easy to carry between two people.",
      category: "furniture",
      condition: "GOOD",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-teak-desk-1",
          url: "/images/item_study_table.jpg",
          alt: "Compact Teak Study Desk",
          sortOrder: 0,
        },
      ],
      location: { town: "Kurunegala", district: "Kurunegala", distanceKm: 3.4 },
      privateHandover: {
        pickupNotes: "Free any day before 7:00 PM near Colombo Road.",
        handoverSpot: "Kurunegala Lake Round entrance",
      },
      giver: {
        id: "member-mahesh",
        displayName: "Mahesh L.",
        role: "Local neighbour",
        isVerified: false,
      },
      createdAt: isoFromOffsetMinutes(540, nowMs),
      updatedAt: isoFromOffsetMinutes(540, nowMs),
    },
    {
      id: "item-singer-fan",
      title: 'Singer 12" Table Fan',
      summary: "Like New · Used one semester",
      description:
        "Quiet Singer 12-inch table fan used for only one semester. Original grille and switch buttons are spotless—ideal for coastal heat or study rooms.",
      category: "electronics",
      condition: "LIKE_NEW",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-singer-fan-1",
          url: "/images/item_table_fan.jpg",
          alt: 'Singer 12" Table Fan',
          sortOrder: 0,
        },
      ],
      location: { town: "Galle", district: "Galle", distanceKm: 4.1 },
      privateHandover: {
        pickupNotes: "Available weekends in Karapitiya / Galle town.",
        handoverSpot: "Galle town bus terminal side entrance",
      },
      giver: {
        id: "member-piumi",
        displayName: "Piumi H.",
        role: "Verified neighbour",
        isVerified: true,
      },
      createdAt: isoFromOffsetMinutes(1440, nowMs),
      updatedAt: isoFromOffsetMinutes(1440, nowMs),
    },
    {
      id: "item-abans-cooker",
      title: "Abans 1.8L Rice Cooker",
      summary: "Good · Includes steamer tray",
      description:
        "Dependable Abans 1.8L rice cooker complete with steamer tray and measuring cup. Cleaned thoroughly and ready for another kitchen.",
      category: "kitchen",
      condition: "GOOD",
      status: "AVAILABLE",
      isUrgent: false,
      deadlineAt: null,
      images: [
        {
          id: "img-abans-cooker-1",
          url: "/images/item_rice_cooker.jpg",
          alt: "Abans 1.8L Rice Cooker",
          sortOrder: 0,
        },
      ],
      location: { town: "Jaffna", district: "Jaffna", distanceKm: 2.9 },
      privateHandover: {
        pickupNotes: "Morning pickups between 8:00 AM and 11:00 AM near Nallur.",
        handoverSpot: "Nallur Kovil public walkway",
      },
      giver: {
        id: "member-sivakumar",
        displayName: "Sivakumar T.",
        role: "Community member",
        isVerified: false,
      },
      createdAt: isoFromOffsetMinutes(1560, nowMs),
      updatedAt: isoFromOffsetMinutes(1560, nowMs),
    },
  ];
}

export function createInitialWantedRequests(
  nowMs: number = Date.now()
): readonly WantedRequest[] {
  const daysLater = (days: number) =>
    new Date(nowMs + days * 86_400_000).toISOString();

  return [
    {
      id: "wanted-study-table",
      title: "Wooden Study Table for University Dorm",
      category: "furniture",
      description:
        "Looking for a sturdy desk for final year thesis work. Any fair condition is fine—I can collect by tuk-tuk.",
      town: "Malabe",
      district: "Colombo",
      radiusKm: 10,
      requester: {
        id: "member-kavinda",
        displayName: "Kavinda P.",
        role: "University student",
        isVerified: true,
      },
      status: "OPEN",
      neededByAt: daysLater(14),
      neededByLabel: "Needed within 2 weeks",
      createdAt: isoFromOffsetMinutes(120, nowMs),
    },
    {
      id: "wanted-calculator",
      title: "Scientific Calculator for A/L Student",
      category: "books",
      description:
        "Need a working Casio fx-991 or similar scientific calculator for my younger sister's Combined Maths classes.",
      town: "Kandy",
      district: "Kandy",
      radiusKm: 15,
      requester: {
        id: "member-nimali",
        displayName: "Nimali S.",
        role: "Local family member",
        isVerified: true,
      },
      status: "OPEN",
      neededByAt: daysLater(10),
      neededByLabel: "Needed within 10 days",
      createdAt: isoFromOffsetMinutes(300, nowMs),
    },
    {
      id: "wanted-stroller",
      title: "Foldable Baby Stroller",
      category: "baby",
      description:
        "Looking for a clean, working stroller for our 8-month-old. Happy to pass it on again when she outgrows it.",
      town: "Colombo",
      district: "Colombo",
      radiusKm: 10,
      requester: {
        id: "member-fathima",
        displayName: "Fathima R.",
        role: "Community member",
        isVerified: false,
      },
      status: "OPEN",
      neededByAt: null,
      neededByLabel: "Flexible timing",
      createdAt: isoFromOffsetMinutes(1440, nowMs),
    },
    {
      id: "wanted-monitor",
      title: "Spare External Monitor for Coding Classes",
      category: "computers",
      description:
        "Setting up a small weekend computer study corner for O/L students in Peradeniya. Any HDMI or VGA display helps.",
      town: "Peradeniya",
      district: "Kandy",
      radiusKm: 15,
      requester: {
        id: "member-harsha",
        displayName: "Harsha G.",
        role: "Volunteer tutor",
        isVerified: true,
      },
      status: "OPEN",
      neededByAt: daysLater(20),
      neededByLabel: "Needed this month",
      createdAt: isoFromOffsetMinutes(1680, nowMs),
    },
    {
      id: "wanted-rice-cooker",
      title: "Small Electric Rice Cooker for Boarding Room",
      category: "kitchen",
      description:
        "First-year nursing student moving to Kurunegala next week. A small working cooker would save a lot of time.",
      town: "Kurunegala",
      district: "Kurunegala",
      radiusKm: 20,
      requester: {
        id: "member-sewwandi",
        displayName: "Sewwandi N.",
        role: "Nursing student",
        isVerified: false,
      },
      status: "OPEN",
      neededByAt: daysLater(7),
      neededByLabel: "Needed this week",
      createdAt: isoFromOffsetMinutes(2880, nowMs),
    },
    {
      id: "wanted-repair-bike",
      title: "Repairable Adult Bicycle Frame",
      category: "repairable",
      description:
        "Happy to fix flat tyres, rusted chains, or cables myself to commute between Galle town and work.",
      town: "Galle",
      district: "Galle",
      radiusKm: 15,
      requester: {
        id: "member-nuwan",
        displayName: "Nuwan B.",
        role: "Community member",
        isVerified: false,
      },
      status: "OPEN",
      neededByAt: null,
      neededByLabel: "Flexible timing",
      createdAt: isoFromOffsetMinutes(3120, nowMs),
    },
  ];
}

export const INITIAL_SAVED_IDS: readonly string[] = [
  "urgent-table-fan",
  "item-casio-calculator",
  "item-dell-monitor",
];

export const INITIAL_RESERVATIONS: readonly Reservation[] = [];

export function createInitialMessages(
  nowMs: number = Date.now()
): readonly ActivityMessage[] {
  const defaultParticipants = [
    GUEST_PARTICIPANT_ID,
    ...DEMO_USERS.map((u) => u.id),
  ];

  return [
    {
      id: "msg-1",
      listingId: "urgent-table-fan",
      wantedRequestId: null,
      counterpartName: "Tharindu M.",
      itemTitle: '12" Electric Table Fan (3-Speed)',
      town: "Kandy",
      lastMessage:
        "Yes, it is still available! I can meet near Katugastota at 5:30 PM.",
      lastMessageAt: isoFromOffsetMinutes(18, nowMs),
      participantIds: ["member-tharindu", ...defaultParticipants],
      unreadByParticipantIds: [...defaultParticipants],
      type: "request",
    },
    {
      id: "msg-2",
      listingId: null,
      wantedRequestId: "wanted-calculator",
      counterpartName: "Nimali S.",
      itemTitle: "Scientific Calculator for A/L Student",
      town: "Kandy",
      lastMessage:
        "Thank you so much for reaching out. Would Saturday morning work?",
      lastMessageAt: isoFromOffsetMinutes(180, nowMs),
      participantIds: ["member-nimali", ...defaultParticipants],
      unreadByParticipantIds: [],
      type: "offer",
    },
    {
      id: "msg-3",
      listingId: "urgent-study-table",
      wantedRequestId: null,
      counterpartName: "Dilani W.",
      itemTitle: "Wooden Study Table with Drawer",
      town: "Peradeniya",
      lastMessage:
        "Please bring a tuk-tuk or small van—I'll keep it near the gate.",
      lastMessageAt: isoFromOffsetMinutes(1440, nowMs),
      participantIds: ["member-dilani", ...defaultParticipants],
      unreadByParticipantIds: [],
      type: "request",
    },
  ];
}

export function createInitialChatThreads(
  messages: readonly ActivityMessage[]
): Readonly<Record<string, readonly ChatBubble[]>> {
  return messages.reduce<Record<string, readonly ChatBubble[]>>((acc, msg) => {
    acc[msg.id] = [
      {
        id: `${msg.id}-b1`,
        conversationId: msg.id,
        senderId: msg.participantIds[0] ?? "counterpart",
        sender: "them",
        text: msg.lastMessage,
        createdAt: msg.lastMessageAt,
        readByParticipantIds:
          msg.unreadByParticipantIds.length === 0 ? [...msg.participantIds] : [],
      },
    ];
    return acc;
  }, {});
}

export const INITIAL_ITEMS: readonly MarketplaceItem[] = createInitialItems();
export const INITIAL_WANTED_REQUESTS: readonly WantedRequest[] =
  createInitialWantedRequests();
export const INITIAL_MESSAGES: readonly ActivityMessage[] =
  createInitialMessages();
export const INITIAL_CHAT_THREADS: Readonly<
  Record<string, readonly ChatBubble[]>
> = createInitialChatThreads(INITIAL_MESSAGES);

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

import type { BusinessInfo, ZoneSummary } from "@/services/publicMenuApi";

export interface ModifierOption {
  name: string;
  price: number;
}

export interface ModifierGroupData {
  _id: string;
  name: string;
  required?: boolean;
  multiSelect?: boolean;
  options: ModifierOption[];
}

export interface HydratedDish {
  _id: string;
  name: string;
  categoryName: string;
  description: string;
  available: boolean;
  unit?: string;
  sizes: {
    small: number;
    large?: number;
    extraLarge?: number;
  };
  modifierGroups: ModifierGroupData[];
  imageUrl: string;
  badge?: string;
  malwaNote?: string;
  spiceTag?: string;
  jainFriendly?: boolean;
  plateAccent?: string;
  isHeroSignature?: boolean;
}

export interface FeastComboCard {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  serves: string;
  tag: string;
  imageUrl: string;
  dishNames: string[];
  fallbackPrice: number;
}

export interface DiningZoneEditorial {
  section: string;
  tagline: string;
  description: string;
  ambience: string;
  imageUrl: string;
  fallbackTotalTables: number;
  fallbackAvailableTables: number;
  fallbackMaxSeats: number;
}

export interface BeverageDessertItem {
  id: string;
  index: string;
  name: string;
  matchProductName?: string;
  category: "Cooling Lassi" | "Royal Sweet" | "Malwa Cooler" | "Kulhad Brew";
  tagline: string;
  description: string;
  fallbackPrice: number;
  imageUrl: string;
  accent: string;
}

export interface EditorialOffer {
  id: string;
  code: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  highlight: string;
  validity: string;
  imageUrl: string;
  ctaLabel: string;
  ctaTarget: "set-table" | "reserve" | "menu-book";
  presetDishName?: string;
}

export interface EveningMood {
  id: string;
  day: string;
  title: string;
  vibe: string;
  timeWindow: string;
  featuredDish: string;
  pairing: string;
  zone: string;
  description: string;
  imageUrl: string;
}

export const RAMA_DEFAULT_BUSINESS: BusinessInfo = {
  name: "Rama Restaurant",
  address:
    "Bolkheda, Near Karni International School, Arora Colony, Mandsaur – 458001, Madhya Pradesh",
  phone: "+91 7422-000000",
  website: "https://ramarestaurantmandsaur.in",
  currency: "INR",
  openingTime: "11:30",
  closingTime: "23:00",
  offDays: [],
  taxRate: 5,
  serviceCharge: 0,
  enableCustomerSelfOrdering: true,
};

export const RAMA_DEFAULT_MODIFIER_GROUPS: Record<string, ModifierGroupData> = {
  spice: {
    _id: "mod-spice-default",
    name: "Spice Level",
    required: false,
    multiSelect: false,
    options: [
      { name: "Mild / Kids Friendly", price: 0 },
      { name: "Medium Spicy", price: 0 },
      { name: "Malwa Spicy (Teekha)", price: 0 },
      { name: "Jain (No Onion / No Garlic)", price: 0 },
    ],
  },
  addons: {
    _id: "mod-addons-default",
    name: "Add-ons & Extras",
    required: false,
    multiSelect: true,
    options: [
      { name: "Extra Desi Ghee Tadka", price: 30 },
      { name: "Extra Butter", price: 25 },
      { name: "Roasted Papad", price: 20 },
      { name: "Boondi Raita Bowl", price: 60 },
    ],
  },
};

export const RAMA_DISH_MEDIA_MAP: Record<
  string,
  {
    imageUrl: string;
    badge?: string;
    malwaNote?: string;
    spiceTag?: string;
    jainFriendly?: boolean;
    plateAccent?: string;
    isHeroSignature?: boolean;
  }
> = {
  "Paneer Tikka Angara": {
    imageUrl:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=85",
    badge: "Clay Tandoor",
    malwaNote: "Smoked over glowing charcoal with Kashmiri chilli & hung curd",
    spiceTag: "Medium Char",
    jainFriendly: true,
    plateAccent: "#B45309",
    isHeroSignature: true,
  },
  "Hara Bhara Kabab": {
    imageUrl:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
    badge: "Starter Classic",
    malwaNote: "Crisp spinach & green pea medallions with house mint chutney",
    spiceTag: "Mild Herb",
    jainFriendly: true,
    plateAccent: "#15803D",
  },
  "Crispy Veg Manchurian": {
    imageUrl:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=85",
    badge: "Wok Tossed",
    malwaNote: "High-flame wok dumplings in toasted garlic-soy glaze",
    spiceTag: "Zesty",
    jainFriendly: false,
    plateAccent: "#9A3412",
  },
  "Chilli Paneer Dry": {
    imageUrl:
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85",
    badge: "Evening Crowd Favourite",
    malwaNote: "Golden paneer tossed with charred bell peppers & spring onion",
    spiceTag: "Bold",
    jainFriendly: true,
    plateAccent: "#B91C1C",
  },
  "Paneer Butter Masala": {
    imageUrl:
      "https://images.unsplash.com/photo-1631452180539-96aca7d48617?auto=format&fit=crop&w=900&q=85",
    badge: "House Bestseller",
    malwaNote: "Velvety tomato-cashew makhani finished with white butter",
    spiceTag: "Rich & Mild",
    jainFriendly: true,
    plateAccent: "#C2410C",
    isHeroSignature: true,
  },
  "Kadhai Paneer": {
    imageUrl:
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=85",
    badge: "Wok Masala",
    malwaNote: "Freshly pounded coriander seeds, roasted capsicum & cottage cheese",
    spiceTag: "Spiced",
    jainFriendly: true,
    plateAccent: "#991B1B",
  },
  "Malwa Sev Tamatar": {
    imageUrl:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85",
    badge: "Mandsaur Signature",
    malwaNote: "Heirloom Malwa tomato gravy crowned with crisp Ratlami sev",
    spiceTag: "Malwa Teekha",
    jainFriendly: true,
    plateAccent: "#D97706",
    isHeroSignature: true,
  },
  "Dal Tadka Desi Ghee": {
    imageUrl:
      "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?auto=format&fit=crop&w=900&q=85",
    badge: "Pure Desi Ghee",
    malwaNote: "Slow-cooked toor & moong dal tempered with roasted jeera & ghee",
    spiceTag: "Comfort",
    jainFriendly: true,
    plateAccent: "#CA8A04",
  },
  "Dal Makhani": {
    imageUrl:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=85",
    badge: "Overnight Simmer",
    malwaNote: "Black urad lentils slow-simmered over embers with cream & butter",
    spiceTag: "Velvety",
    jainFriendly: true,
    plateAccent: "#7C2D12",
    isHeroSignature: true,
  },
  "Jeera Rice": {
    imageUrl:
      "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=900&q=85",
    badge: "Aged Basmati",
    malwaNote: "Fluffy long-grain basmati perfumed with cumin & desi ghee",
    spiceTag: "Aromatic",
    jainFriendly: true,
    plateAccent: "#A16207",
  },
  "Veg Dum Biryani": {
    imageUrl:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85",
    badge: "Handi Sealed",
    malwaNote: "Saffron basmati & seasonal vegetables slow-steamed in sealed handi",
    spiceTag: "Royal Spice",
    jainFriendly: true,
    plateAccent: "#B45309",
    isHeroSignature: true,
  },
  "Butter Naan": {
    imageUrl:
      "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=85",
    badge: "Clay Oven",
    malwaNote: "Blistered tandoor flatbread brushed generously with melted butter",
    spiceTag: "Warm Bread",
    jainFriendly: true,
    plateAccent: "#92400E",
  },
  "Tandoori Butter Roti": {
    imageUrl:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=85",
    badge: "Whole Wheat",
    malwaNote: "Crisp whole-wheat tandoor roti glazed with fresh churned butter",
    spiceTag: "Everyday",
    jainFriendly: true,
    plateAccent: "#78350F",
  },
  "Rama Maharaja Thali": {
    imageUrl:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=85",
    badge: "Grand Feast",
    malwaNote: "Paneer Sabzi, Seasonal Veg, Dal Tadka, Jeera Rice, Breads, Raita, Papad & Sweet",
    spiceTag: "Complete Meal",
    jainFriendly: true,
    plateAccent: "#8B1E1E",
    isHeroSignature: true,
  },
  "Punjabi Sweet Lassi": {
    imageUrl:
      "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=900&q=85",
    badge: "Churned Fresh",
    malwaNote: "Thick hand-churned curd lassi crowned with malai & pistachios",
    spiceTag: "Chilled",
    jainFriendly: true,
    plateAccent: "#D97706",
  },
  "Hot Gulab Jamun (2 Pcs)": {
    imageUrl:
      "https://images.unsplash.com/photo-1605197161470-5d2a493c46b5?auto=format&fit=crop&w=900&q=85",
    badge: "Warm Sweet",
    malwaNote: "Melt-in-mouth khoya dumplings in cardamom-rose syrup",
    spiceTag: "Sweet",
    jainFriendly: true,
    plateAccent: "#9A3412",
  },
};

export const RAMA_FALLBACK_PRODUCTS: HydratedDish[] = [
  {
    _id: "seed-paneer-tikka-angara",
    name: "Paneer Tikka Angara",
    categoryName: "Tandoori & Starters",
    description:
      "Char-grilled cottage cheese cubes marinated in hung curd, Kashmiri chilli, and tandoori spices.",
    available: true,
    unit: "plate",
    sizes: { small: 180, large: 280 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice, RAMA_DEFAULT_MODIFIER_GROUPS.addons],
    ...RAMA_DISH_MEDIA_MAP["Paneer Tikka Angara"],
  },
  {
    _id: "seed-malwa-sev-tamatar",
    name: "Malwa Sev Tamatar",
    categoryName: "Paneer & Veg Curries",
    description:
      "Mandsaur & Malwa signature tangy tomato curry topped with crisp Ratlami sev and fresh coriander.",
    available: true,
    unit: "bowl",
    sizes: { small: 120, large: 190 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice, RAMA_DEFAULT_MODIFIER_GROUPS.addons],
    ...RAMA_DISH_MEDIA_MAP["Malwa Sev Tamatar"],
  },
  {
    _id: "seed-rama-maharaja-thali",
    name: "Rama Maharaja Thali",
    categoryName: "Rama Special Thalis",
    description:
      "Paneer Sabzi, Seasonal Veg, Dal Tadka, Jeera Rice, 4 Butter Roti/2 Naan, Raita, Papad, Salad & Sweet.",
    available: true,
    unit: "thali",
    sizes: { small: 260, large: 340 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice],
    ...RAMA_DISH_MEDIA_MAP["Rama Maharaja Thali"],
  },
  {
    _id: "seed-paneer-butter-masala",
    name: "Paneer Butter Masala",
    categoryName: "Paneer & Veg Curries",
    description:
      "Soft paneer simmered in rich tomato-cashew makhani gravy finished with cream and butter.",
    available: true,
    unit: "bowl",
    sizes: { small: 180, large: 290 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice, RAMA_DEFAULT_MODIFIER_GROUPS.addons],
    ...RAMA_DISH_MEDIA_MAP["Paneer Butter Masala"],
  },
  {
    _id: "seed-dal-makhani",
    name: "Dal Makhani",
    categoryName: "Dal, Rice & Biryani",
    description: "Slow-simmered black urad lentils enriched with butter and cream.",
    available: true,
    unit: "bowl",
    sizes: { small: 150, large: 240 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice, RAMA_DEFAULT_MODIFIER_GROUPS.addons],
    ...RAMA_DISH_MEDIA_MAP["Dal Makhani"],
  },
  {
    _id: "seed-veg-dum-biryani",
    name: "Veg Dum Biryani",
    categoryName: "Dal, Rice & Biryani",
    description:
      "Fragrant saffron basmati layered with spiced vegetables, mint, and served with raita.",
    available: true,
    unit: "handi",
    sizes: { small: 160, large: 250 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice, RAMA_DEFAULT_MODIFIER_GROUPS.addons],
    ...RAMA_DISH_MEDIA_MAP["Veg Dum Biryani"],
  },
  {
    _id: "seed-hara-bhara-kabab",
    name: "Hara Bhara Kabab",
    categoryName: "Tandoori & Starters",
    description: "Crisp spinach, green pea, and spiced potato patties served with mint chutney.",
    available: true,
    unit: "plate",
    sizes: { small: 150, large: 240 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice],
    ...RAMA_DISH_MEDIA_MAP["Hara Bhara Kabab"],
  },
  {
    _id: "seed-kadhai-paneer",
    name: "Kadhai Paneer",
    categoryName: "Paneer & Veg Curries",
    description:
      "Paneer cooked with crushed coriander seeds, roasted capsicum, and spicy onion-tomato masala.",
    available: true,
    unit: "bowl",
    sizes: { small: 180, large: 290 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice, RAMA_DEFAULT_MODIFIER_GROUPS.addons],
    ...RAMA_DISH_MEDIA_MAP["Kadhai Paneer"],
  },
  {
    _id: "seed-dal-tadka-desi-ghee",
    name: "Dal Tadka Desi Ghee",
    categoryName: "Dal, Rice & Biryani",
    description: "Yellow toor & moong dal tempered with roasted cumin, garlic, and pure desi ghee.",
    available: true,
    unit: "bowl",
    sizes: { small: 110, large: 180 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice, RAMA_DEFAULT_MODIFIER_GROUPS.addons],
    ...RAMA_DISH_MEDIA_MAP["Dal Tadka Desi Ghee"],
  },
  {
    _id: "seed-jeera-rice",
    name: "Jeera Rice",
    categoryName: "Dal, Rice & Biryani",
    description: "Long-grain basmati rice tempered with aromatic cumin seeds and ghee.",
    available: true,
    unit: "plate",
    sizes: { small: 90, large: 150 },
    modifierGroups: [],
    ...RAMA_DISH_MEDIA_MAP["Jeera Rice"],
  },
  {
    _id: "seed-butter-naan",
    name: "Butter Naan",
    categoryName: "Tandoori Breads",
    description: "Clay-oven baked leavened flatbread brushed with melted butter.",
    available: true,
    unit: "pcs",
    sizes: { small: 45 },
    modifierGroups: [],
    ...RAMA_DISH_MEDIA_MAP["Butter Naan"],
  },
  {
    _id: "seed-tandoori-butter-roti",
    name: "Tandoori Butter Roti",
    categoryName: "Tandoori Breads",
    description: "Whole-wheat tandoori roti finished with fresh butter.",
    available: true,
    unit: "pcs",
    sizes: { small: 22 },
    modifierGroups: [],
    ...RAMA_DISH_MEDIA_MAP["Tandoori Butter Roti"],
  },
  {
    _id: "seed-crispy-veg-manchurian",
    name: "Crispy Veg Manchurian",
    categoryName: "Indo-Chinese",
    description: "Wok-tossed vegetable dumplings in garlic-soy chili sauce (Dry or Gravy).",
    available: true,
    unit: "plate",
    sizes: { small: 140, large: 220 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice],
    ...RAMA_DISH_MEDIA_MAP["Crispy Veg Manchurian"],
  },
  {
    _id: "seed-chilli-paneer-dry",
    name: "Chilli Paneer Dry",
    categoryName: "Indo-Chinese",
    description: "Cottage cheese tossed with bell peppers, spring onions, and house Indo-Chinese sauce.",
    available: true,
    unit: "plate",
    sizes: { small: 170, large: 260 },
    modifierGroups: [RAMA_DEFAULT_MODIFIER_GROUPS.spice],
    ...RAMA_DISH_MEDIA_MAP["Chilli Paneer Dry"],
  },
  {
    _id: "seed-punjabi-sweet-lassi",
    name: "Punjabi Sweet Lassi",
    categoryName: "Beverages & Desserts",
    description: "Thick churned curd lassi topped with malai and crushed pistachios.",
    available: true,
    unit: "glass",
    sizes: { small: 80, large: 110 },
    modifierGroups: [],
    ...RAMA_DISH_MEDIA_MAP["Punjabi Sweet Lassi"],
  },
  {
    _id: "seed-hot-gulab-jamun",
    name: "Hot Gulab Jamun (2 Pcs)",
    categoryName: "Beverages & Desserts",
    description: "Soft khoya dumplings soaked in warm cardamom-rose sugar syrup.",
    available: true,
    unit: "plate",
    sizes: { small: 70 },
    modifierGroups: [],
    ...RAMA_DISH_MEDIA_MAP["Hot Gulab Jamun (2 Pcs)"],
  },
];

export const RAMA_FEAST_COMBOS: FeastComboCard[] = [
  {
    id: "combo-maharaja",
    index: "01",
    title: "Maharaja Thali & Lassi Duo",
    subtitle: "Our signature brass thali paired with chilled pistachio malai lassi.",
    serves: "Serves 1–2",
    tag: "Lunch & Dinner Icon",
    imageUrl:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=85",
    dishNames: ["Rama Maharaja Thali", "Punjabi Sweet Lassi"],
    fallbackPrice: 340,
  },
  {
    id: "combo-malwa-family",
    index: "02",
    title: "Malwa Heritage Family Spread",
    subtitle: "Malwa Sev Tamatar, Dal Tadka Desi Ghee, Jeera Rice & 4 Tandoori Rotis.",
    serves: "Serves 3–4",
    tag: "Mandsaur Classic",
    imageUrl:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85",
    dishNames: ["Malwa Sev Tamatar", "Dal Tadka Desi Ghee", "Jeera Rice", "Tandoori Butter Roti"],
    fallbackPrice: 410,
  },
  {
    id: "combo-tandoor-evening",
    index: "03",
    title: "Tandoor & Makhani Table",
    subtitle: "Smoky Paneer Tikka Angara, Paneer Butter Masala, 2 Butter Naan & Gulab Jamun.",
    serves: "Serves 2–3",
    tag: "Date & Friends",
    imageUrl:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=85",
    dishNames: ["Paneer Tikka Angara", "Paneer Butter Masala", "Butter Naan", "Hot Gulab Jamun (2 Pcs)"],
    fallbackPrice: 520,
  },
  {
    id: "combo-garden-six",
    index: "04",
    title: "Garden Lawn Celebration (6 Guests)",
    subtitle: "Veg Dum Biryani, Dal Makhani, Kadhai Paneer, Hara Bhara Kabab & Butter Naans.",
    serves: "Serves 5–6",
    tag: "Family Celebration",
    imageUrl:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85",
    dishNames: ["Veg Dum Biryani", "Dal Makhani", "Kadhai Paneer", "Hara Bhara Kabab", "Butter Naan"],
    fallbackPrice: 820,
  },
];

export const RAMA_DINING_ZONES: DiningZoneEditorial[] = [
  {
    section: "AC Family Hall",
    tagline: "Cool comfort for unhurried multi-generational dinners",
    description:
      "Plush booth seating, soft warm brass sconces, and whisper-quiet air conditioning designed for Mandsaur families.",
    ambience: "Climate-Controlled · Family Booths",
    imageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85",
    fallbackTotalTables: 3,
    fallbackAvailableTables: 3,
    fallbackMaxSeats: 6,
  },
  {
    section: "Main Dining",
    tagline: "Front-row warmth beside the aroma of clay tandoor",
    description:
      "Lively, sunlit timber tables with quick table-QR ordering and effortless service for everyday lunches and evening catch-ups.",
    ambience: "Vibrant · Quick Service",
    imageUrl:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=85",
    fallbackTotalTables: 2,
    fallbackAvailableTables: 2,
    fallbackMaxSeats: 4,
  },
  {
    section: "Garden Lawn",
    tagline: "Open-air Malwa evenings under warm fairy lights",
    description:
      "Spacious lawn tables built for cool Mandsaur nights, celebratory group spreads, and unhurried conversations under the stars.",
    ambience: "Open-Air · Group Friendly",
    imageUrl:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85",
    fallbackTotalTables: 2,
    fallbackAvailableTables: 2,
    fallbackMaxSeats: 8,
  },
  {
    section: "Private Dining",
    tagline: "Enclosed VIP cabin for milestones & business hosts",
    description:
      "A serene 10-seater private dining room tailored for family anniversaries, corporate lunches, and custom Jain feast menus.",
    ambience: "Private Cabin · Up to 10 Guests",
    imageUrl:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=85",
    fallbackTotalTables: 1,
    fallbackAvailableTables: 1,
    fallbackMaxSeats: 10,
  },
];

export const RAMA_BEVERAGE_DESSERT_REEL: BeverageDessertItem[] = [
  {
    id: "reel-lassi",
    index: "01",
    name: "Punjabi Sweet Lassi",
    matchProductName: "Punjabi Sweet Lassi",
    category: "Cooling Lassi",
    tagline: "Hand-churned curd, thick malai & crushed pistachio",
    description:
      "Served ice-cold in tall brass tumblers — the classic cooling counterbalance to Malwa spices.",
    fallbackPrice: 80,
    imageUrl:
      "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=85",
    accent: "#D97706",
  },
  {
    id: "reel-gulab-jamun",
    index: "02",
    name: "Hot Gulab Jamun (2 Pcs)",
    matchProductName: "Hot Gulab Jamun (2 Pcs)",
    category: "Royal Sweet",
    tagline: "Warm khoya pearls in rose-cardamom syrup",
    description:
      "House-rolled khoya dumplings fried to deep amber and steeped in fragrant green cardamom chashni.",
    fallbackPrice: 70,
    imageUrl:
      "https://images.unsplash.com/photo-1605197161470-5d2a493c46b5?auto=format&fit=crop&w=800&q=85",
    accent: "#8B1E1E",
  },
  {
    id: "reel-kesar-thandai",
    index: "03",
    name: "Kesar Badam Thandai",
    matchProductName: "Punjabi Sweet Lassi",
    category: "Malwa Cooler",
    tagline: "Saffron strands, roasted almonds & fennel spice",
    description:
      "Chilled festive milk infusion stone-ground with melon seeds, black peppercorn, and Kashmiri kesar.",
    fallbackPrice: 110,
    imageUrl:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85",
    accent: "#B45309",
  },
  {
    id: "reel-masala-chaas",
    index: "04",
    name: "Malwa Roasted Jeera Chaas",
    matchProductName: "Punjabi Sweet Lassi",
    category: "Malwa Cooler",
    tagline: "Spiced buttermilk with black salt & fresh mint",
    description:
      "Light, digestive village-style mattha whisked with roasted cumin, coriander leaf, and rock salt.",
    fallbackPrice: 60,
    imageUrl:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=85",
    accent: "#15803D",
  },
  {
    id: "reel-kulhad-chai",
    index: "05",
    name: "Adrak Elaichi Kulhad Chai",
    matchProductName: "Hot Gulab Jamun (2 Pcs)",
    category: "Kulhad Brew",
    tagline: "Crushed ginger, cardamom & earthy clay aroma",
    description:
      "Simmered Assam tea poured steaming hot into fire-baked mitti kulhads for late-evening conversations.",
    fallbackPrice: 45,
    imageUrl:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=85",
    accent: "#9A3412",
  },
  {
    id: "reel-kulfi-falooda",
    index: "06",
    name: "Shahi Rabri Matka Kulfi",
    matchProductName: "Hot Gulab Jamun (2 Pcs)",
    category: "Royal Sweet",
    tagline: "Slow-reduced milk kulfi with rose & pistachio",
    description:
      "Dense, creamy earthenware kulfi finished with chilled kesar rabri and toasted silvered almonds.",
    fallbackPrice: 120,
    imageUrl:
      "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=85",
    accent: "#7C2D12",
  },
];

export const RAMA_OFFERS: EditorialOffer[] = [
  {
    id: "offer-thali-hour",
    code: "THALI · 11:30–15:30",
    eyebrow: "MIDDAY ROYALTY",
    title: "Rama Maharaja Thali Hour",
    subtitle:
      "A complete 9-course vegetarian feast served piping hot on brassware — ideal for Arora Colony lunches and visiting families.",
    highlight: "Starting ₹260 · Unlimited Warmth",
    validity: "Daily Lunch Service · Dine-in & Takeaway",
    imageUrl:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1100&q=85",
    ctaLabel: "Add Thali to My Table",
    ctaTarget: "set-table",
    presetDishName: "Rama Maharaja Thali",
  },
  {
    id: "offer-jain-kitchen",
    code: "100% PURE VEG · JAIN",
    eyebrow: "SATVIK PREPARATION",
    title: "Dedicated Jain & No-Onion-Garlic Kitchen",
    subtitle:
      "Every signature paneer curry, dal, and Malwa Sev Tamatar can be prepared fresh without onion or garlic using separate utensils.",
    highlight: "Zero Extra Charge · Select in Modifiers",
    validity: "Available All Day · Lunch & Dinner",
    imageUrl:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1100&q=85",
    ctaLabel: "Explore Jain-Friendly Menu",
    ctaTarget: "menu-book",
  },
  {
    id: "offer-garden-feast",
    code: "GARDEN LAWN · GROUPS",
    eyebrow: "MANDSAUR EVENINGS",
    title: "Pre-Order Your Table, Skip the Wait",
    subtitle:
      "Build your family spread online before you leave home. Your tandoor starters hit the clay oven right as you arrive.",
    highlight: "Instant KDS Sync · VIP Cabin & Lawn",
    validity: "Every Evening · 18:30 – 23:00",
    imageUrl:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1100&q=85",
    ctaLabel: "Reserve Garden Table",
    ctaTarget: "reserve",
  },
  {
    id: "offer-direct-order",
    code: "DIRECT FROM KITCHEN",
    eyebrow: "ZERO MARKUP DELIVERY",
    title: "Direct Online Takeaway & Mandsaur Delivery",
    subtitle:
      "Order straight from Rama Restaurant at exact dine-in menu prices with live kitchen token tracking.",
    highlight: "Exact Dine-In Prices · Live Order Tracker",
    validity: "Arora Colony, Bolkheda & Central Mandsaur",
    imageUrl:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1100&q=85",
    ctaLabel: "Start Online Order",
    ctaTarget: "set-table",
  },
];

export const RAMA_EVENING_MOODS: EveningMood[] = [
  {
    id: "mood-mon",
    day: "MONDAY",
    title: "Malwa Heritage Night",
    vibe: "Homestyle comfort & fiery Ratlami sev",
    timeWindow: "19:00 – 22:30",
    featuredDish: "Malwa Sev Tamatar & Desi Ghee Dal",
    pairing: "Roasted Jeera Chaas",
    zone: "Main Dining",
    description:
      "Ease into the week with authentic Mandsaur flavours tempered in pure desi ghee and paired with hot tandoori rotis.",
    imageUrl:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "mood-tue",
    day: "TUESDAY",
    title: "Angara Tandoor Flames",
    vibe: "Charcoal smoke & sizzler aromas",
    timeWindow: "18:30 – 22:45",
    featuredDish: "Paneer Tikka Angara & Hara Bhara Kabab",
    pairing: "Mint Chutney & Masala Papad",
    zone: "Garden Lawn",
    description:
      "Our clay tandoor runs at peak glow all evening — crisp charred edges, smoky marinades, and blistered butter naan.",
    imageUrl:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "mood-wed",
    day: "WEDNESDAY",
    title: "Midweek Maharaja Thali",
    vibe: "Grand brass platters for the whole family",
    timeWindow: "12:00 – 22:30",
    featuredDish: "Rama Maharaja Thali",
    pairing: "Punjabi Sweet Lassi",
    zone: "AC Family Hall",
    description:
      "Skip midweek cooking with a generous nine-item pure vegetarian thali served swiftly in our cool AC Family Hall.",
    imageUrl:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "mood-thu",
    day: "THURSDAY",
    title: "Saffron Handi & Makhani",
    vibe: "Slow-simmered lentils & aromatic dum",
    timeWindow: "19:00 – 23:00",
    featuredDish: "Veg Dum Biryani & Overnight Dal Makhani",
    pairing: "Boondi Raita Bowl",
    zone: "AC Family Hall",
    description:
      "Sealed earthen handis opened tableside, releasing saffron basmati steam alongside velvety 12-hour Dal Makhani.",
    imageUrl:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "mood-fri",
    day: "FRIDAY",
    title: "Wok & Lawn Catch-Ups",
    vibe: "Indo-Chinese crunch under open skies",
    timeWindow: "18:30 – 23:00",
    featuredDish: "Chilli Paneer Dry & Crispy Veg Manchurian",
    pairing: "Kesar Badam Thandai",
    zone: "Garden Lawn",
    description:
      "Kick off the weekend with friends on the Garden Lawn — sizzling Indo-Chinese starters and unhurried late dinners.",
    imageUrl:
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "mood-sat",
    day: "SATURDAY",
    title: "Grand Celebration Table",
    vibe: "Birthdays, milestones & VIP cabin feasts",
    timeWindow: "18:30 – 23:00",
    featuredDish: "Paneer Butter Masala, Kadhai Paneer & Naan Basket",
    pairing: "Hot Gulab Jamun (2 Pcs)",
    zone: "Private Dining",
    description:
      "Mandsaur's favourite Saturday night gathering spot — reserve our 10-seater VIP Cabin or Lawn tables with pre-ordered spreads.",
    imageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "mood-sun",
    day: "SUNDAY",
    title: "Royal Family Feast",
    vibe: "Multi-generational lunches & sweet endings",
    timeWindow: "11:30 – 23:00",
    featuredDish: "Rama Maharaja Thali & Veg Dum Biryani",
    pairing: "Shahi Rabri Matka Kulfi",
    zone: "AC Family Hall",
    description:
      "Three generations around one table — pure vegetarian hospitality, Jain-friendly curries, and warm gulab jamuns to close.",
    imageUrl:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80",
  },
];

export const hydrateProductsFromApi = (apiProducts?: any[]): HydratedDish[] => {
  if (!Array.isArray(apiProducts) || apiProducts.length === 0) {
    return RAMA_FALLBACK_PRODUCTS;
  }

  return apiProducts.map((p, idx) => {
    const media =
      RAMA_DISH_MEDIA_MAP[p.name] ||
      RAMA_FALLBACK_PRODUCTS[idx % RAMA_FALLBACK_PRODUCTS.length];

    const categoryName =
      typeof p.category === "object" && p.category?.name
        ? p.category.name
        : typeof p.category === "string"
        ? p.category
        : "Signature Dishes";

    const rawModifiers: ModifierGroupData[] = Array.isArray(p.modifierGroups)
      ? p.modifierGroups
          .filter((g: any) => g && g.name && Array.isArray(g.options))
          .map((g: any) => ({
            _id: g._id || g.name,
            name: g.name,
            required: Boolean(g.required),
            multiSelect: Boolean(g.multiSelect),
            options: g.options.map((o: any) => ({
              name: o.name,
              price: Number(o.price) || 0,
            })),
          }))
      : [];

    const smallPrice =
      Number(p.sizes?.small) || Number(p.sizes?.large) || Number(p.price) || 160;
    const largePrice = p.sizes?.large ? Number(p.sizes.large) : undefined;
    const extraLargePrice = p.sizes?.extraLarge ? Number(p.sizes.extraLarge) : undefined;

    return {
      _id: p._id,
      name: p.name,
      categoryName,
      description:
        p.description ||
        "Prepared fresh in our pure vegetarian Malwa & North Indian kitchen.",
      available: p.available !== false,
      unit: p.unit || "plate",
      sizes: {
        small: smallPrice,
        ...(largePrice ? { large: largePrice } : {}),
        ...(extraLargePrice ? { extraLarge: extraLargePrice } : {}),
      },
      modifierGroups: rawModifiers,
      imageUrl: p.imageUrl || media.imageUrl,
      badge: media.badge || categoryName,
      malwaNote: media.malwaNote || p.description,
      spiceTag: media.spiceTag || "Pure Veg",
      jainFriendly: media.jainFriendly ?? true,
      plateAccent: media.plateAccent || "#8B1E1E",
      isHeroSignature: Boolean(media.isHeroSignature),
    };
  });
};

export const hydrateZonesFromApi = (apiZones?: ZoneSummary[]) => {
  const apiMap = new Map<string, ZoneSummary>();
  if (Array.isArray(apiZones)) {
    for (const z of apiZones) {
      apiMap.set(z.section.toLowerCase(), z);
    }
  }

  return RAMA_DINING_ZONES.map((editorial) => {
    const live = apiMap.get(editorial.section.toLowerCase());
    return {
      ...editorial,
      totalTables: live ? live.totalTables : editorial.fallbackTotalTables,
      availableTables: live ? live.availableTables : editorial.fallbackAvailableTables,
      maxSeats: live ? live.maxSeats : editorial.fallbackMaxSeats,
    };
  });
};

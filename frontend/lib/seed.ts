import type {
  Enrollment,
  GalleryItem,
  Graduate,
  Order,
  Product,
  ShopSettings,
  Testimonial,
  TrainingProgram,
} from "./types";

export const DEFAULT_SETTINGS: ShopSettings = {
  companyName: "RV Cakes & Pastries",
  tagline: "Handcrafted celebration cakes, warm daily pastries, and a hands-on baking academy.",
  story:
    "Started from a love for rich buttercream, flaky pastries, and joyful celebrations, RV Cakes & Pastries has grown into both a full-service confectionery kitchen and a trusted training academy. Every sponge is baked from scratch, every pastry batch leaves the oven warm, and every student learns practical craft they can turn into a business.",
  mission:
    "To deliver unforgettable cakes and confectioneries for life’s big and small moments, while equipping aspiring bakers with real kitchen skills, confidence, and business readiness.",
  email: "orders@rvcakes.com",
  phone: "+234 800 000 0000",
  whatsapp: "",
  telegramHandle: "",
  address: "14 Confectionery Way, Victoria Island, Lagos",
  instagram: "@rvcakesandpastries",
  openTime: "08:00",
  closeTime: "19:00",
  acceptingOrders: true,
  studentsTaught: 100,
  studentsGraduated: 50,
  cohortsCompleted: 5,
  yearsExperience: 10,
};

export const SEED_PRODUCTS: Product[] = [];

export const SEED_GALLERY: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Royal Plum Three-Tier Wedding Cake",
    category: "Wedding Cakes",
    caption: "Hand-piped buttercream pearls, edible gold leaf, and fresh berry floral crown for 180 guests.",
    imageUrl: "",
    featured: true,
  },
  {
    id: "gal-2",
    title: "Midnight Gold 30th Birthday Cake",
    category: "Birthday Cakes",
    caption: "Double chocolate fudge sponge wrapped in velvet ganache and geometric gold wafers.",
    imageUrl: "",
    featured: true,
  },
  {
    id: "gal-3",
    title: "Executive Event Pastry & Parfait Spread",
    category: "Pastries & Platters",
    caption: "120 assorted mini doughnuts, meat pies, puff puff skewers, and chilled parfait cups.",
    imageUrl: "",
    featured: true,
  },
  {
    id: "gal-4",
    title: "Cohort 28 Fondant & Buttercream Practical",
    category: "Academy",
    caption: "Students completing their final live cake-stacking assessment before graduation day.",
    imageUrl: "",
    featured: true,
  },
];

export const SEED_PROGRAMS: TrainingProgram[] = [
  {
    id: "prog-1",
    title: "Foundations of Baking & Pastries",
    slug: "foundations-of-baking-and-pastries",
    level: "Beginner",
    duration: "4 Weeks (Mon, Wed & Fri)",
    schedule: "10:00 AM – 2:00 PM • In-person Kitchen Lab",
    fee: 145000,
    nextStartDate: "2027-01-18",
    description:
      "Master commercial sponge baking, flaky pastries, yeast doughs, and kitchen hygiene from zero experience.",
    curriculum: [
      "Baking science: flour, leavening, and oven temperature control",
      "Classic cakes: vanilla, red velvet, chocolate fudge, and fruitcake",
      "Nigerian & continental pastries: meat pies, sausage rolls, buns, puff puff",
      "Enriched yeast doughs: brioche doughnuts, cinnamon rolls, and bread",
      "Costing, packaging, and launching your first home bakery menu",
    ],
    imageUrl: "",
    active: true,
  },
  {
    id: "prog-2",
    title: "Professional Cake Decorating & Sugar Craft",
    slug: "professional-cake-decorating-and-sugar-craft",
    level: "Intermediate",
    duration: "6 Weeks (Weekdays or Weekend Track)",
    schedule: "10:00 AM – 3:00 PM • Studio & Decorating Bench",
    fee: 220000,
    nextStartDate: "2027-02-01",
    description:
      "Achieve razor-sharp buttercream edges, flawless fondant panelling, tiered cake engineering, and floral piping.",
    curriculum: [
      "Swiss meringue, American, and whipped ganache frostings",
      "Sharp-edge ganache & buttercream finishing techniques",
      "Fondant covering, marbling, textures, and sugar flowers",
      "Multi-tier doweling, stacking, and long-distance delivery safety",
      "Client consultations, pricing tiered cakes, and portfolio shoot",
    ],
    imageUrl: "",
    active: true,
  },
  {
    id: "prog-3",
    title: "Confectionery, Parfaits & Small Chops Business",
    slug: "confectionery-parfaits-and-small-chops-business",
    level: "Masterclass",
    duration: "2 Weeks Intensive",
    schedule: "11:00 AM – 3:00 PM • Hands-on Production",
    fee: 95000,
    nextStartDate: "2027-01-25",
    description:
      "Build a high-margin daily food brand centered on Greek yoghurt, parfaits, zobo, small chops platters, and gift boxes.",
    curriculum: [
      "Thick probiotic yoghurt culturing and flavour infusions",
      "Granola roasting, parfait layering, and cold-chain shelf life",
      "Event small chops prep: samosas, spring rolls, puff puff, and dips",
      "Artisanal zobo and mocktail batching for retail & catering",
      "Menu photography, WhatsApp/Telegram order workflows, and branding",
    ],
    imageUrl: "",
    active: true,
  },
];

export const SEED_GRADUATES: Graduate[] = [
  {
    id: "grad-1",
    name: "Chidinma Okafor",
    cohort: "Cohort 24",
    programTitle: "Professional Cake Decorating & Sugar Craft",
    businessName: "Deema Sweetery",
    story:
      "Joined RV Academy with zero decorating experience. Within three months of graduating, she booked her first 3-tier wedding cake and now runs a thriving studio.",
    photoUrl: "",
    featured: true,
  },
  {
    id: "grad-2",
    name: "Tunde Adeyemi",
    cohort: "Cohort 26",
    programTitle: "Foundations of Baking & Pastries",
    businessName: "BiteBox Confectionery",
    story:
      "Learned high-volume doughnut and meat-pie production at RV and now supplies pastries to four corporate offices every morning.",
    photoUrl: "",
    featured: true,
  },
  {
    id: "grad-3",
    name: "Amina Bello",
    cohort: "Cohort 28",
    programTitle: "Confectionery, Parfaits & Small Chops Business",
    businessName: "Lush Bowl & Zobo",
    story:
      "Turned the 2-week parfait and drinks intensive into a weekend pop-up brand selling 150+ yoghurt parfaits weekly.",
    photoUrl: "",
    featured: true,
  },
];

export const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: "test-1",
    authorName: "Folake Martins",
    role: "Customer",
    quote:
      "RV Cakes made our engagement cake and pastry platters—every guest asked where the puff puff and red velvet came from.",
    rating: 5,
    featured: true,
  },
  {
    id: "test-2",
    authorName: "Chidinma Okafor",
    role: "Graduate",
    quote:
      "The instructors don’t hide recipes or shortcuts. We practiced until our buttercream edges were clean enough for real clients.",
    rating: 5,
    featured: true,
  },
  {
    id: "test-3",
    authorName: "Ibrahim Musa",
    role: "Customer",
    quote:
      "Their fruit parfaits and spiced zobo are always fresh and consistent. Ordering for our office Fridays is effortless.",
    rating: 5,
    featured: true,
  },
];

export const SEED_ORDERS: Order[] = [];
export const SEED_ENROLLMENTS: Enrollment[] = [];

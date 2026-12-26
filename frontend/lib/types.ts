export const PRODUCT_CATEGORIES = [
  "Cakes",
  "Confectioneries",
  "Pastries",
  "Yoghurt & Parfaits",
  "Drinks",
  "Gift Boxes",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const ORDER_STATUSES = [
  "new",
  "confirmed",
  "baking",
  "ready",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ENROLLMENT_STATUSES = [
  "pending",
  "contacted",
  "enrolled",
  "completed",
  "cancelled",
] as const;

export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

export const GALLERY_CATEGORIES = [
  "Wedding Cakes",
  "Birthday Cakes",
  "Pastries & Platters",
  "Academy",
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export interface ShopSettings {
  companyName: string;
  tagline: string;
  story: string;
  mission: string;
  email: string;
  phone: string;
  whatsapp: string;
  telegramHandle: string;
  address: string;
  instagram: string;
  openTime: string;
  closeTime: string;
  acceptingOrders: boolean;
  studentsTaught: number;
  studentsGraduated: number;
  cohortsCompleted: number;
  yearsExperience: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory | string;
  description: string;
  price: number;
  available: boolean;
  featured: boolean;
  imageUrl: string;
  sortOrder: number;
  createdAt?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  email: string;
  neededDate: string;
  deliveryType: "pickup" | "delivery";
  deliveryAddress: string;
  note: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderPayload {
  customerName: string;
  phone: string;
  email: string;
  neededDate: string;
  deliveryType: "pickup" | "delivery";
  deliveryAddress: string;
  note: string;
  items: OrderItem[];
  total: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory | string;
  caption: string;
  imageUrl: string;
  featured: boolean;
  createdAt?: string;
}

export interface TrainingProgram {
  id: string;
  title: string;
  slug: string;
  level: "Beginner" | "Intermediate" | "Masterclass" | string;
  duration: string;
  schedule: string;
  fee: number;
  nextStartDate: string;
  description: string;
  curriculum: string[];
  imageUrl: string;
  active: boolean;
  createdAt?: string;
}

export interface Graduate {
  id: string;
  name: string;
  cohort: string;
  programTitle: string;
  story: string;
  businessName: string;
  photoUrl: string;
  featured: boolean;
  createdAt?: string;
}

export interface Enrollment {
  id: string;
  programId: string;
  programTitle?: string;
  fullName: string;
  phone: string;
  email: string;
  preferredStart: string;
  experienceLevel: string;
  note: string;
  status: EnrollmentStatus;
  createdAt: string;
}

export interface CreateEnrollmentPayload {
  programId: string;
  programTitle?: string;
  fullName: string;
  phone: string;
  email: string;
  preferredStart: string;
  experienceLevel: string;
  note: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  role: "Customer" | "Graduate" | string;
  quote: string;
  rating: number;
  featured: boolean;
  createdAt?: string;
}

export interface SiteBundle {
  settings: ShopSettings;
  products: Product[];
  gallery: GalleryItem[];
  programs: TrainingProgram[];
  graduates: Graduate[];
  testimonials: Testimonial[];
}

export const EMPTY_SETTINGS: ShopSettings = {
  companyName: "RV Cakes & Pastries",
  tagline: "",
  story: "",
  mission: "",
  email: "",
  phone: "",
  whatsapp: "",
  telegramHandle: "",
  address: "",
  instagram: "",
  openTime: "08:00",
  closeTime: "19:00",
  acceptingOrders: true,
  studentsTaught: 0,
  studentsGraduated: 0,
  cohortsCompleted: 0,
  yearsExperience: 0,
};

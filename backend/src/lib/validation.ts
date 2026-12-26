import { z } from "zod";

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().email().optional().or(z.literal("")),
  neededDate: z.string().trim().min(4).max(30),
  deliveryType: z.enum(["pickup", "delivery"]).default("pickup"),
  deliveryAddress: z.string().trim().max(300).optional().default(""),
  note: z.string().trim().max(1000).optional().default(""),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        price: z.number().nonnegative(),
        qty: z.number().int().positive(),
      })
    )
    .min(1),
  total: z.number().nonnegative(),
});

export const orderStatusSchema = z.object({
  status: z.enum(["new", "confirmed", "baking", "ready", "delivered", "cancelled"]),
});

export const createEnrollmentSchema = z.object({
  programId: z.string().trim().min(1),
  programTitle: z.string().trim().optional().default(""),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().email(),
  preferredStart: z.string().trim().max(30).optional().default(""),
  experienceLevel: z.string().trim().max(100).optional().default(""),
  note: z.string().trim().max(1000).optional().default(""),
});

export const enrollmentStatusSchema = z.object({
  status: z.enum(["pending", "contacted", "enrolled", "completed", "cancelled"]),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(1).max(150),
  slug: z.string().trim().optional(),
  category: z.string().trim().min(1).max(80),
  description: z.string().trim().max(800).optional().default(""),
  price: z.coerce.number().int().nonnegative().default(0),
  available: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
  imageUrl: z.string().trim().optional().default(""),
  sortOrder: z.coerce.number().int().optional().default(0),
});

export const programInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().optional(),
  level: z.string().trim().min(1).max(60).default("Beginner"),
  duration: z.string().trim().max(100).optional().default(""),
  schedule: z.string().trim().max(160).optional().default(""),
  fee: z.coerce.number().int().nonnegative().default(0),
  nextStartDate: z.string().trim().max(40).optional().default(""),
  description: z.string().trim().max(1200).optional().default(""),
  curriculum: z.array(z.string()).optional().default([]),
  imageUrl: z.string().trim().optional().default(""),
  active: z.boolean().optional().default(true),
});

export const graduateInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  cohort: z.string().trim().max(80).optional().default(""),
  programTitle: z.string().trim().max(160).optional().default(""),
  story: z.string().trim().max(1200).optional().default(""),
  businessName: z.string().trim().max(140).optional().default(""),
  photoUrl: z.string().trim().optional().default(""),
  featured: z.boolean().optional().default(true),
});

export const galleryInputSchema = z.object({
  title: z.string().trim().min(1).max(150),
  category: z.string().trim().min(1).max(80),
  caption: z.string().trim().max(600).optional().default(""),
  imageUrl: z.string().trim().optional().default(""),
  featured: z.boolean().optional().default(true),
});

export const testimonialInputSchema = z.object({
  authorName: z.string().trim().min(1).max(120),
  role: z.string().trim().max(60).optional().default("Customer"),
  quote: z.string().trim().min(2).max(1000),
  rating: z.coerce.number().int().min(1).max(5).optional().default(5),
  featured: z.boolean().optional().default(true),
});

export const settingsInputSchema = z.object({
  companyName: z.string().trim().min(1),
  tagline: z.string().trim().default(""),
  story: z.string().trim().default(""),
  mission: z.string().trim().default(""),
  email: z.string().trim().default(""),
  phone: z.string().trim().default(""),
  whatsapp: z.string().trim().default(""),
  telegramHandle: z.string().trim().default(""),
  address: z.string().trim().default(""),
  instagram: z.string().trim().default(""),
  openTime: z.string().trim().default("08:00"),
  closeTime: z.string().trim().default("19:00"),
  acceptingOrders: z.boolean().default(true),
  studentsTaught: z.coerce.number().int().nonnegative().default(0),
  studentsGraduated: z.coerce.number().int().nonnegative().default(0),
  cohortsCompleted: z.coerce.number().int().nonnegative().default(0),
  yearsExperience: z.coerce.number().int().nonnegative().default(0),
});

import crypto from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { getSupabase } from "../config/supabase";
import {
  mapEnrollmentFromDb,
  mapGalleryFromDb,
  mapGraduateFromDb,
  mapOrderFromDb,
  mapProductFromDb,
  mapProgramFromDb,
  mapSettingsFromDb,
  mapSettingsToDb,
  mapTestimonialFromDb,
  slugify,
} from "../lib/mappers";
import {
  enrollmentStatusSchema,
  galleryInputSchema,
  graduateInputSchema,
  orderStatusSchema,
  productInputSchema,
  programInputSchema,
  settingsInputSchema,
  testimonialInputSchema,
} from "../lib/validation";
import {
  requireAdmin,
  signAdminToken,
  verifyAdminCredentials,
} from "../middleware/auth";
import { uploadImageMiddleware } from "../middleware/upload";
import { uploadToSupabaseBucket } from "../services/storage";

const router = Router();

const wrap =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

router.post("/login", (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  if (!verifyAdminCredentials(email, password)) {
    res.status(401).json({ error: "Invalid admin credentials." });
    return;
  }
  const token = signAdminToken(email);
  res.json({ token });
});

router.use(requireAdmin);

router.post(
  "/upload",
  uploadImageMiddleware.single("file"),
  wrap(async (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: "No image file provided." });
      return;
    }
    const folder = typeof req.body?.folder === "string" ? req.body.folder : "products";
    const url = await uploadToSupabaseBucket(req.file, folder);
    res.status(201).json({ url });
  })
);

router.put(
  "/settings",
  wrap(async (req, res) => {
    const parsed = settingsInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("shop_settings")
      .upsert(mapSettingsToDb(parsed), { onConflict: "id" })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.json(mapSettingsFromDb(data));
  })
);

// ---------- Products ----------

router.post(
  "/products",
  wrap(async (req, res) => {
    const parsed = productInputSchema.parse(req.body);
    const supabase = getSupabase();
    const baseSlug = slugify(parsed.slug || parsed.name) || "product";
    const uniqueSlug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;

    const { data, error } = await supabase
      .from("products")
      .insert({
        name: parsed.name,
        slug: uniqueSlug,
        category: parsed.category,
        description: parsed.description,
        price: parsed.price,
        available: parsed.available,
        featured: parsed.featured,
        image_url: parsed.imageUrl,
        sort_order: parsed.sortOrder,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    res.status(201).json(mapProductFromDb(data));
  })
);

router.put(
  "/products/:id",
  wrap(async (req, res) => {
    const parsed = productInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("products")
      .update({
        name: parsed.name,
        category: parsed.category,
        description: parsed.description,
        price: parsed.price,
        available: parsed.available,
        featured: parsed.featured,
        image_url: parsed.imageUrl,
        sort_order: parsed.sortOrder,
      })
      .eq("id", req.params.id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    res.json(mapProductFromDb(data));
  })
);

router.delete(
  "/products/:id",
  wrap(async (req, res) => {
    const supabase = getSupabase();
    const { error } = await supabase.from("products").delete().eq("id", req.params.id);
    if (error) throw new Error(error.message);
    res.status(204).send();
  })
);

// ---------- Orders ----------

router.get(
  "/orders",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    res.json(data.map(mapOrderFromDb));
  })
);

router.put(
  "/orders/:id",
  wrap(async (req, res) => {
    const parsed = orderStatusSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("orders")
      .update({ status: parsed.status })
      .eq("id", req.params.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.json(mapOrderFromDb(data));
  })
);

// ---------- Training Programs ----------

router.get(
  "/programs",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("training_programs")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    res.json(data.map(mapProgramFromDb));
  })
);

router.post(
  "/programs",
  wrap(async (req, res) => {
    const parsed = programInputSchema.parse(req.body);
    const supabase = getSupabase();
    const baseSlug = slugify(parsed.slug || parsed.title) || "program";
    const uniqueSlug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;

    const { data, error } = await supabase
      .from("training_programs")
      .insert({
        title: parsed.title,
        slug: uniqueSlug,
        level: parsed.level,
        duration: parsed.duration,
        schedule: parsed.schedule,
        fee: parsed.fee,
        next_start_date: parsed.nextStartDate,
        description: parsed.description,
        curriculum: parsed.curriculum,
        image_url: parsed.imageUrl,
        active: parsed.active,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.status(201).json(mapProgramFromDb(data));
  })
);

router.put(
  "/programs/:id",
  wrap(async (req, res) => {
    const parsed = programInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("training_programs")
      .update({
        title: parsed.title,
        level: parsed.level,
        duration: parsed.duration,
        schedule: parsed.schedule,
        fee: parsed.fee,
        next_start_date: parsed.nextStartDate,
        description: parsed.description,
        curriculum: parsed.curriculum,
        image_url: parsed.imageUrl,
        active: parsed.active,
      })
      .eq("id", req.params.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.json(mapProgramFromDb(data));
  })
);

router.delete(
  "/programs/:id",
  wrap(async (req, res) => {
    const supabase = getSupabase();
    const { error } = await supabase
      .from("training_programs")
      .delete()
      .eq("id", req.params.id);
    if (error) throw new Error(error.message);
    res.status(204).send();
  })
);

// ---------- Enrollments ----------

router.get(
  "/enrollments",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("enrollments")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    res.json(data.map(mapEnrollmentFromDb));
  })
);

router.put(
  "/enrollments/:id",
  wrap(async (req, res) => {
    const parsed = enrollmentStatusSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("enrollments")
      .update({ status: parsed.status })
      .eq("id", req.params.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.json(mapEnrollmentFromDb(data));
  })
);

// ---------- Graduates ----------

router.post(
  "/graduates",
  wrap(async (req, res) => {
    const parsed = graduateInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("graduates")
      .insert({
        name: parsed.name,
        cohort: parsed.cohort,
        program_title: parsed.programTitle,
        story: parsed.story,
        business_name: parsed.businessName,
        photo_url: parsed.photoUrl,
        featured: parsed.featured,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.status(201).json(mapGraduateFromDb(data));
  })
);

router.put(
  "/graduates/:id",
  wrap(async (req, res) => {
    const parsed = graduateInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("graduates")
      .update({
        name: parsed.name,
        cohort: parsed.cohort,
        program_title: parsed.programTitle,
        story: parsed.story,
        business_name: parsed.businessName,
        photo_url: parsed.photoUrl,
        featured: parsed.featured,
      })
      .eq("id", req.params.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.json(mapGraduateFromDb(data));
  })
);

router.delete(
  "/graduates/:id",
  wrap(async (req, res) => {
    const supabase = getSupabase();
    const { error } = await supabase.from("graduates").delete().eq("id", req.params.id);
    if (error) throw new Error(error.message);
    res.status(204).send();
  })
);

// ---------- Gallery ----------

router.post(
  "/gallery",
  wrap(async (req, res) => {
    const parsed = galleryInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("gallery_items")
      .insert({
        title: parsed.title,
        category: parsed.category,
        caption: parsed.caption,
        image_url: parsed.imageUrl,
        featured: parsed.featured,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.status(201).json(mapGalleryFromDb(data));
  })
);

router.put(
  "/gallery/:id",
  wrap(async (req, res) => {
    const parsed = galleryInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("gallery_items")
      .update({
        title: parsed.title,
        category: parsed.category,
        caption: parsed.caption,
        image_url: parsed.imageUrl,
        featured: parsed.featured,
      })
      .eq("id", req.params.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.json(mapGalleryFromDb(data));
  })
);

router.delete(
  "/gallery/:id",
  wrap(async (req, res) => {
    const supabase = getSupabase();
    const { error } = await supabase
      .from("gallery_items")
      .delete()
      .eq("id", req.params.id);
    if (error) throw new Error(error.message);
    res.status(204).send();
  })
);

// ---------- Testimonials ----------

router.post(
  "/testimonials",
  wrap(async (req, res) => {
    const parsed = testimonialInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("testimonials")
      .insert({
        author_name: parsed.authorName,
        role: parsed.role,
        quote: parsed.quote,
        rating: parsed.rating,
        featured: parsed.featured,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.status(201).json(mapTestimonialFromDb(data));
  })
);

router.put(
  "/testimonials/:id",
  wrap(async (req, res) => {
    const parsed = testimonialInputSchema.parse(req.body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("testimonials")
      .update({
        author_name: parsed.authorName,
        role: parsed.role,
        quote: parsed.quote,
        rating: parsed.rating,
        featured: parsed.featured,
      })
      .eq("id", req.params.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    res.json(mapTestimonialFromDb(data));
  })
);

router.delete(
  "/testimonials/:id",
  wrap(async (req, res) => {
    const supabase = getSupabase();
    const { error } = await supabase
      .from("testimonials")
      .delete()
      .eq("id", req.params.id);
    if (error) throw new Error(error.message);
    res.status(204).send();
  })
);

export default router;

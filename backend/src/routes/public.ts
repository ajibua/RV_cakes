import crypto from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { getSupabase } from "../config/supabase";
import {
  mapGalleryFromDb,
  mapGraduateFromDb,
  mapOrderFromDb,
  mapProductFromDb,
  mapProgramFromDb,
  mapSettingsFromDb,
  mapTestimonialFromDb,
  mapEnrollmentFromDb,
} from "../lib/mappers";
import { createEnrollmentSchema, createOrderSchema } from "../lib/validation";
import { notifyNewEnrollment, notifyNewOrder } from "../services/notifications";

const router = Router();

const wrap =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

async function fetchSettings() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("shop_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (data) return mapSettingsFromDb(data);

  const { data: created, error: insertError } = await supabase
    .from("shop_settings")
    .upsert({ id: 1, company_name: "RV Cakes & Pastries" }, { onConflict: "id" })
    .select("*")
    .single();
  if (insertError) throw new Error(insertError.message);
  return mapSettingsFromDb(created);
}

async function generateUniqueOrderCode(): Promise<string> {
  const supabase = getSupabase();
  for (let i = 0; i < 6; i++) {
    const code = `RV-${crypto.randomInt(10_000_000, 100_000_000)}`;
    const { data, error } = await supabase
      .from("orders")
      .select("id")
      .eq("order_code", code)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return code;
  }
  throw new Error("Could not generate a unique order reference. Please try again.");
}

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "rv-cakes-backend",
    timestamp: new Date().toISOString(),
  });
});

router.get(
  "/site",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const [settings, productsRes, galleryRes, programsRes, graduatesRes, testimonialsRes] =
      await Promise.all([
        fetchSettings(),
        supabase.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
        supabase.from("gallery_items").select("*").order("created_at", { ascending: false }),
        supabase.from("training_programs").select("*").eq("active", true).order("created_at", { ascending: true }),
        supabase.from("graduates").select("*").order("created_at", { ascending: false }),
        supabase.from("testimonials").select("*").order("created_at", { ascending: false }),
      ]);

    if (productsRes.error) throw new Error(productsRes.error.message);
    if (galleryRes.error) throw new Error(galleryRes.error.message);
    if (programsRes.error) throw new Error(programsRes.error.message);
    if (graduatesRes.error) throw new Error(graduatesRes.error.message);
    if (testimonialsRes.error) throw new Error(testimonialsRes.error.message);

    res.json({
      settings,
      products: productsRes.data.map(mapProductFromDb),
      gallery: galleryRes.data.map(mapGalleryFromDb),
      programs: programsRes.data.map(mapProgramFromDb),
      graduates: graduatesRes.data.map(mapGraduateFromDb),
      testimonials: testimonialsRes.data.map(mapTestimonialFromDb),
    });
  })
);

router.get(
  "/site/settings",
  wrap(async (_req, res) => {
    res.json(await fetchSettings());
  })
);

router.get(
  "/products",
  wrap(async (req, res) => {
    const supabase = getSupabase();
    let query = supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
    if (category && category !== "All") {
      query = query.eq("category", category);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    res.json(data.map(mapProductFromDb));
  })
);

router.get(
  "/gallery",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    res.json(data.map(mapGalleryFromDb));
  })
);

router.get(
  "/programs",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("training_programs")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    res.json(data.map(mapProgramFromDb));
  })
);

router.get(
  "/graduates",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("graduates")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    res.json(data.map(mapGraduateFromDb));
  })
);

router.get(
  "/testimonials",
  wrap(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    res.json(data.map(mapTestimonialFromDb));
  })
);

router.post(
  "/orders",
  wrap(async (req, res) => {
    const parsed = createOrderSchema.parse(req.body);
    const settings = await fetchSettings();
    if (!settings.acceptingOrders) {
      res.status(400).json({ error: "Orders are currently paused." });
      return;
    }

    const supabase = getSupabase();
    const productIds = parsed.items.map((i) => i.id);
    const { data: dbProducts, error: productLookupError } = await supabase
      .from("products")
      .select("id, name, price, available")
      .in("id", productIds);
    if (productLookupError) throw new Error(productLookupError.message);

    const dbMap = new Map(
      (dbProducts || []).map((p) => [String(p.id), p as Record<string, unknown>])
    );
    const unavailableItem = parsed.items.find((item) => {
      const product = dbMap.get(item.id);
      return !product || product.available !== true;
    });
    if (unavailableItem) {
      res.status(400).json({
        error: "One or more items are no longer available. Refresh the menu and try again.",
      });
      return;
    }

    const verifiedItems = parsed.items.map((item) => {
      const dbProd = dbMap.get(item.id)!;
      return {
        id: item.id,
        name: String(dbProd.name),
        price: Number(dbProd.price ?? 0),
        qty: item.qty,
      };
    });

    const computedTotal = verifiedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const orderCode = await generateUniqueOrderCode();

    const { data, error } = await supabase
      .from("orders")
      .insert({
        order_code: orderCode,
        customer_name: parsed.customerName,
        phone: parsed.phone,
        email: parsed.email || "",
        needed_date: parsed.neededDate,
        delivery_type: parsed.deliveryType,
        delivery_address: parsed.deliveryAddress || "",
        note: parsed.note || "",
        items: verifiedItems,
        total: computedTotal,
        status: "new",
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    const created = mapOrderFromDb(data);

    // Await notifications so serverless runtimes (Vercel) complete Email + Telegram delivery before returning
    await notifyNewOrder({
      orderCode: created.orderCode,
      customerName: created.customerName,
      phone: created.phone,
      email: created.email,
      neededDate: created.neededDate,
      deliveryType: created.deliveryType,
      deliveryAddress: created.deliveryAddress,
      note: created.note,
      items: verifiedItems,
      total: created.total,
    });

    res.status(201).json(created);
  })
);

router.get(
  "/orders/:orderCode",
  wrap(async (req, res) => {
    const rawCode = Array.isArray(req.params.orderCode)
      ? req.params.orderCode[0]
      : req.params.orderCode;
    const code = rawCode.trim().toUpperCase();
    const phoneInput = typeof req.query.phone === "string" ? req.query.phone.replace(/\D/g, "") : "";
    if (!phoneInput || phoneInput.length < 6) {
      res.status(400).json({ error: "Please provide the phone number used for the order." });
      return;
    }

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("order_code", code)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) {
      res.status(404).json({ error: "Order not found." });
      return;
    }

    const storedDigits = String(data.phone || "").replace(/\D/g, "");
    const matches = storedDigits === phoneInput;

    if (!matches) {
      res.status(404).json({ error: "Order not found." });
      return;
    }

    res.json(mapOrderFromDb(data));
  })
);

router.post(
  "/enrollments",
  wrap(async (req, res) => {
    const parsed = createEnrollmentSchema.parse(req.body);
    const supabase = getSupabase();

    let resolvedTitle = parsed.programTitle;
    if (!resolvedTitle) {
      const { data: prog } = await supabase
        .from("training_programs")
        .select("title")
        .eq("id", parsed.programId)
        .maybeSingle();
      if (prog?.title) resolvedTitle = String(prog.title);
    }

    const { data, error } = await supabase
      .from("enrollments")
      .insert({
        program_id: parsed.programId,
        program_title: resolvedTitle || parsed.programId,
        full_name: parsed.fullName,
        phone: parsed.phone,
        email: parsed.email,
        preferred_start: parsed.preferredStart || "",
        experience_level: parsed.experienceLevel || "",
        note: parsed.note || "",
        status: "pending",
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    const created = mapEnrollmentFromDb(data);

    await notifyNewEnrollment({
      programTitle: created.programTitle,
      fullName: created.fullName,
      phone: created.phone,
      email: created.email,
      preferredStart: created.preferredStart,
      experienceLevel: created.experienceLevel,
      note: created.note,
    });

    res.status(201).json(created);
  })
);

export default router;

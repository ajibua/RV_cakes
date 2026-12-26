import {
  DEFAULT_SETTINGS,
  SEED_ENROLLMENTS,
  SEED_GALLERY,
  SEED_GRADUATES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_TESTIMONIALS,
} from "./seed";
import type {
  CreateEnrollmentPayload,
  CreateOrderPayload,
  Enrollment,
  GalleryItem,
  Graduate,
  Order,
  Product,
  ShopSettings,
  SiteBundle,
  Testimonial,
  TrainingProgram,
} from "./types";
import { SEED_PROGRAMS } from "./seed";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "rv:adminToken";

export function isRemoteApiConfigured(): boolean {
  return Boolean(API_BASE);
}

export function naira(amount: number | string | undefined | null): string {
  const num = Number(amount);
  return num > 0 ? `₦${num.toLocaleString("en-NG")}` : "Price on request";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isOpen(settings: Pick<ShopSettings, "openTime" | "closeTime">): boolean {
  const now = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
  const { openTime, closeTime } = settings;
  return openTime <= closeTime
    ? now >= openTime && now < closeTime
    : now >= openTime || now < closeTime;
}

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`rv:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`rv:${key}`, JSON.stringify(value));
}

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id)
    ? list.map((x) => (x.id === item.id ? item : x))
    : [item, ...list];
}

function newId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

function generateOrderCode(): string {
  const num = Math.floor(10_000_000 + Math.random() * 90_000_000);
  return `RV-${num}`;
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (options.auth) {
    const token = getAdminToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
    ...options,
    headers,
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || errBody.message || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ---------- Public Bundle & Queries ----------

export async function getSiteBundle(): Promise<SiteBundle> {
  if (API_BASE) {
    return request<SiteBundle>("/site");
  }
  return {
    settings: readLocal("settings", DEFAULT_SETTINGS),
    products: readLocal("products", SEED_PRODUCTS),
    gallery: readLocal("gallery", SEED_GALLERY),
    programs: readLocal("programs", SEED_PROGRAMS),
    graduates: readLocal("graduates", SEED_GRADUATES),
    testimonials: readLocal("testimonials", SEED_TESTIMONIALS),
  };
}

export async function getSettings(): Promise<ShopSettings> {
  if (API_BASE) {
    return request<ShopSettings>("/site/settings");
  }
  return readLocal("settings", DEFAULT_SETTINGS);
}

export async function getProducts(): Promise<Product[]> {
  if (API_BASE) {
    return request<Product[]>("/products");
  }
  return readLocal("products", SEED_PRODUCTS);
}

export async function getGallery(): Promise<GalleryItem[]> {
  if (API_BASE) {
    return request<GalleryItem[]>("/gallery");
  }
  return readLocal("gallery", SEED_GALLERY);
}

export async function getPrograms(includeInactive = false): Promise<TrainingProgram[]> {
  if (API_BASE) {
    return request<TrainingProgram[]>(
      includeInactive ? "/admin/programs" : "/programs",
      { auth: includeInactive }
    );
  }
  const all = readLocal("programs", SEED_PROGRAMS);
  return includeInactive ? all : all.filter((p) => p.active);
}

export async function getGraduates(): Promise<Graduate[]> {
  if (API_BASE) {
    return request<Graduate[]>("/graduates");
  }
  return readLocal("graduates", SEED_GRADUATES);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (API_BASE) {
    return request<Testimonial[]>("/testimonials");
  }
  return readLocal("testimonials", SEED_TESTIMONIALS);
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  if (API_BASE) {
    return request<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  const created: Order = {
    ...payload,
    id: newId("ord"),
    orderCode: generateOrderCode(),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  const existing = readLocal("orders", SEED_ORDERS);
  writeLocal("orders", [created, ...existing]);
  return created;
}

export async function trackOrder(orderCode: string, phone: string): Promise<Order | null> {
  const code = orderCode.trim().toUpperCase();
  const cleanPhone = phone.replace(/\D/g, "");
  if (API_BASE) {
    try {
      return await request<Order>(
        `/orders/${encodeURIComponent(code)}?phone=${encodeURIComponent(phone.trim())}`
      );
    } catch (err) {
      if (err instanceof Error && err.message === "Order not found.") return null;
      throw err;
    }
  }
  const orders = readLocal("orders", SEED_ORDERS);
  return (
    orders.find((o) => {
      const matchCode = o.orderCode.toUpperCase() === code;
      const oPhone = o.phone.replace(/\D/g, "");
      const matchPhone = oPhone === cleanPhone;
      return matchCode && matchPhone;
    }) || null
  );
}

export async function createEnrollment(
  payload: CreateEnrollmentPayload
): Promise<Enrollment> {
  if (API_BASE) {
    return request<Enrollment>("/enrollments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  const created: Enrollment = {
    ...payload,
    id: newId("enr"),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  const existing = readLocal("enrollments", SEED_ENROLLMENTS);
  writeLocal("enrollments", [created, ...existing]);
  return created;
}

// ---------- Admin Auth & Operations ----------

export async function adminLogin(
  email: string,
  password: string
): Promise<{ token: string; mode: "remote" | "demo" }> {
  if (API_BASE) {
    try {
      const res = await request<{ token: string }>("/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setAdminToken(res.token);
      return { token: res.token, mode: "remote" };
    } catch (err) {
      throw err;
    }
  }
  if (
    email.trim().toLowerCase() === "admin@rvcakes.com" &&
    password === "rvadmin123"
  ) {
    const token = "demo-admin-session";
    setAdminToken(token);
    return { token, mode: "demo" };
  }
  throw new Error("Invalid admin credentials.");
}

export async function compressImageForDemo(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 900 / img.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

async function prepareUploadFile(file: File): Promise<File> {
  if (file.size <= 2.5 * 1024 * 1024) return file;
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85)
  );
  if (!blob) return file;
  const base = file.name.replace(/\.[^.]+$/, "") || "upload";
  return new File([blob], `${base}.jpg`, { type: "image/jpeg" });
}

export async function uploadImage(
  file: File,
  folder: "products" | "gallery" | "programs" | "graduates"
): Promise<string> {
  if (API_BASE) {
    try {
      const readyFile = await prepareUploadFile(file);
      const form = new FormData();
      form.append("file", readyFile);
      form.append("folder", folder);
      const res = await request<{ url: string }>("/admin/upload", {
        method: "POST",
        body: form,
        auth: true,
      });
      return res.url;
    } catch (err) {
      throw err;
    }
  }
  return compressImageForDemo(file);
}

export async function saveSettings(settings: ShopSettings): Promise<ShopSettings> {
  if (API_BASE) {
    try {
      return await request<ShopSettings>("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(settings),
        auth: true,
      });
    } catch (err) {
      throw err;
    }
  }
  writeLocal("settings", settings);
  return settings;
}

export async function saveProduct(
  product: Partial<Product> & Pick<Product, "name" | "category">
): Promise<Product> {
  const item: Product = {
    id: product.id || newId("prod"),
    name: product.name,
    slug: product.slug || slugify(product.name),
    category: product.category,
    description: product.description || "",
    price: Number(product.price || 0),
    available: product.available ?? true,
    featured: product.featured ?? false,
    imageUrl: product.imageUrl || "",
    sortOrder: Number(product.sortOrder || 0),
  };
  if (API_BASE) {
    try {
      return await request<Product>(
        product.id ? `/admin/products/${product.id}` : "/admin/products",
        {
          method: product.id ? "PUT" : "POST",
          body: JSON.stringify(item),
          auth: true,
        }
      );
    } catch (err) {
      throw err;
    }
  }
  writeLocal("products", upsert(readLocal("products", SEED_PRODUCTS), item));
  return item;
}

export async function deleteProduct(id: string): Promise<void> {
  if (API_BASE) {
    try {
      await request<void>(`/admin/products/${id}`, { method: "DELETE", auth: true });
      return;
    } catch (err) {
      throw err;
    }
  }
  writeLocal(
    "products",
    readLocal("products", SEED_PRODUCTS).filter((p) => p.id !== id)
  );
}

export async function getOrders(): Promise<Order[]> {
  if (API_BASE) {
    try {
      return await request<Order[]>("/admin/orders", { auth: true });
    } catch (err) {
      throw err;
    }
  }
  return readLocal("orders", SEED_ORDERS);
}

export async function updateOrder(order: Order): Promise<Order> {
  if (API_BASE) {
    try {
      return await request<Order>(`/admin/orders/${order.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: order.status }),
        auth: true,
      });
    } catch (err) {
      throw err;
    }
  }
  writeLocal("orders", upsert(readLocal("orders", SEED_ORDERS), order));
  return order;
}

export async function saveProgram(
  program: Partial<TrainingProgram> & Pick<TrainingProgram, "title">
): Promise<TrainingProgram> {
  const item: TrainingProgram = {
    id: program.id || newId("prog"),
    title: program.title,
    slug: program.slug || slugify(program.title),
    level: program.level || "Beginner",
    duration: program.duration || "4 Weeks",
    schedule: program.schedule || "10:00 AM – 2:00 PM",
    fee: Number(program.fee || 0),
    nextStartDate: program.nextStartDate || "",
    description: program.description || "",
    curriculum: program.curriculum || [],
    imageUrl: program.imageUrl || "",
    active: program.active ?? true,
  };
  if (API_BASE) {
    try {
      return await request<TrainingProgram>(
        program.id ? `/admin/programs/${program.id}` : "/admin/programs",
        {
          method: program.id ? "PUT" : "POST",
          body: JSON.stringify(item),
          auth: true,
        }
      );
    } catch (err) {
      throw err;
    }
  }
  writeLocal("programs", upsert(readLocal("programs", SEED_PROGRAMS), item));
  return item;
}

export async function deleteProgram(id: string): Promise<void> {
  if (API_BASE) {
    try {
      await request<void>(`/admin/programs/${id}`, { method: "DELETE", auth: true });
      return;
    } catch (err) {
      throw err;
    }
  }
  writeLocal(
    "programs",
    readLocal("programs", SEED_PROGRAMS).filter((p) => p.id !== id)
  );
}

export async function getEnrollments(): Promise<Enrollment[]> {
  if (API_BASE) {
    try {
      return await request<Enrollment[]>("/admin/enrollments", { auth: true });
    } catch (err) {
      throw err;
    }
  }
  return readLocal("enrollments", SEED_ENROLLMENTS);
}

export async function updateEnrollment(enrollment: Enrollment): Promise<Enrollment> {
  if (API_BASE) {
    try {
      return await request<Enrollment>(`/admin/enrollments/${enrollment.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: enrollment.status }),
        auth: true,
      });
    } catch (err) {
      throw err;
    }
  }
  writeLocal("enrollments", upsert(readLocal("enrollments", SEED_ENROLLMENTS), enrollment));
  return enrollment;
}

export async function saveGraduate(
  graduate: Partial<Graduate> & Pick<Graduate, "name">
): Promise<Graduate> {
  const item: Graduate = {
    id: graduate.id || newId("grad"),
    name: graduate.name,
    cohort: graduate.cohort || "",
    programTitle: graduate.programTitle || "",
    story: graduate.story || "",
    businessName: graduate.businessName || "",
    photoUrl: graduate.photoUrl || "",
    featured: graduate.featured ?? true,
  };
  if (API_BASE) {
    try {
      return await request<Graduate>(
        graduate.id ? `/admin/graduates/${graduate.id}` : "/admin/graduates",
        {
          method: graduate.id ? "PUT" : "POST",
          body: JSON.stringify(item),
          auth: true,
        }
      );
    } catch (err) {
      throw err;
    }
  }
  writeLocal("graduates", upsert(readLocal("graduates", SEED_GRADUATES), item));
  return item;
}

export async function deleteGraduate(id: string): Promise<void> {
  if (API_BASE) {
    try {
      await request<void>(`/admin/graduates/${id}`, { method: "DELETE", auth: true });
      return;
    } catch (err) {
      throw err;
    }
  }
  writeLocal(
    "graduates",
    readLocal("graduates", SEED_GRADUATES).filter((g) => g.id !== id)
  );
}

export async function saveGalleryItem(
  itemInput: Partial<GalleryItem> & Pick<GalleryItem, "title" | "category">
): Promise<GalleryItem> {
  const item: GalleryItem = {
    id: itemInput.id || newId("gal"),
    title: itemInput.title,
    category: itemInput.category,
    caption: itemInput.caption || "",
    imageUrl: itemInput.imageUrl || "",
    featured: itemInput.featured ?? true,
  };
  if (API_BASE) {
    try {
      return await request<GalleryItem>(
        itemInput.id ? `/admin/gallery/${itemInput.id}` : "/admin/gallery",
        {
          method: itemInput.id ? "PUT" : "POST",
          body: JSON.stringify(item),
          auth: true,
        }
      );
    } catch (err) {
      throw err;
    }
  }
  writeLocal("gallery", upsert(readLocal("gallery", SEED_GALLERY), item));
  return item;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  if (API_BASE) {
    try {
      await request<void>(`/admin/gallery/${id}`, { method: "DELETE", auth: true });
      return;
    } catch (err) {
      throw err;
    }
  }
  writeLocal(
    "gallery",
    readLocal("gallery", SEED_GALLERY).filter((g) => g.id !== id)
  );
}

export async function saveTestimonial(
  input: Partial<Testimonial> & Pick<Testimonial, "authorName" | "quote">
): Promise<Testimonial> {
  const item: Testimonial = {
    id: input.id || newId("test"),
    authorName: input.authorName,
    role: input.role || "Customer",
    quote: input.quote,
    rating: Number(input.rating || 5),
    featured: input.featured ?? true,
  };
  if (API_BASE) {
    try {
      return await request<Testimonial>(
        input.id ? `/admin/testimonials/${input.id}` : "/admin/testimonials",
        {
          method: input.id ? "PUT" : "POST",
          body: JSON.stringify(item),
          auth: true,
        }
      );
    } catch (err) {
      throw err;
    }
  }
  writeLocal("testimonials", upsert(readLocal("testimonials", SEED_TESTIMONIALS), item));
  return item;
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (API_BASE) {
    try {
      await request<void>(`/admin/testimonials/${id}`, { method: "DELETE", auth: true });
      return;
    } catch (err) {
      throw err;
    }
  }
  writeLocal(
    "testimonials",
    readLocal("testimonials", SEED_TESTIMONIALS).filter((t) => t.id !== id)
  );
}

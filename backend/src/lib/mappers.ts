// Maps Supabase snake_case rows <-> Frontend camelCase API contracts

export interface ShopSettingsDTO {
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

export function mapSettingsFromDb(row: Record<string, unknown>): ShopSettingsDTO {
  return {
    companyName: String(row.company_name ?? "RV Cakes & Pastries"),
    tagline: String(row.tagline ?? ""),
    story: String(row.story ?? ""),
    mission: String(row.mission ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    whatsapp: String(row.whatsapp ?? ""),
    telegramHandle: String(row.telegram_handle ?? ""),
    address: String(row.address ?? ""),
    instagram: String(row.instagram ?? ""),
    openTime: String(row.open_time ?? "08:00"),
    closeTime: String(row.close_time ?? "19:00"),
    acceptingOrders: Boolean(row.accepting_orders ?? true),
    studentsTaught: Number(row.students_taught ?? 0),
    studentsGraduated: Number(row.students_graduated ?? 0),
    cohortsCompleted: Number(row.cohorts_completed ?? 0),
    yearsExperience: Number(row.years_experience ?? 0),
  };
}

export function mapSettingsToDb(dto: ShopSettingsDTO) {
  return {
    id: 1,
    company_name: dto.companyName,
    tagline: dto.tagline,
    story: dto.story,
    mission: dto.mission,
    email: dto.email,
    phone: dto.phone,
    whatsapp: dto.whatsapp,
    telegram_handle: dto.telegramHandle,
    address: dto.address,
    instagram: dto.instagram,
    open_time: dto.openTime,
    close_time: dto.closeTime,
    accepting_orders: dto.acceptingOrders,
    students_taught: dto.studentsTaught,
    students_graduated: dto.studentsGraduated,
    cohorts_completed: dto.cohortsCompleted,
    years_experience: dto.yearsExperience,
    updated_at: new Date().toISOString(),
  };
}

export function mapProductFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category: String(row.category),
    description: String(row.description ?? ""),
    price: Number(row.price ?? 0),
    available: Boolean(row.available ?? true),
    featured: Boolean(row.featured ?? false),
    imageUrl: String(row.image_url ?? ""),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export function mapOrderFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    orderCode: String(row.order_code),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    email: String(row.email ?? ""),
    neededDate: String(row.needed_date),
    deliveryType: String(row.delivery_type) as "pickup" | "delivery",
    deliveryAddress: String(row.delivery_address ?? ""),
    note: String(row.note ?? ""),
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total ?? 0),
    status: String(row.status),
    createdAt: String(row.created_at),
  };
}

export function mapGalleryFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: String(row.title),
    category: String(row.category),
    caption: String(row.caption ?? ""),
    imageUrl: String(row.image_url ?? ""),
    featured: Boolean(row.featured ?? true),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export function mapProgramFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    level: String(row.level),
    duration: String(row.duration ?? ""),
    schedule: String(row.schedule ?? ""),
    fee: Number(row.fee ?? 0),
    nextStartDate: String(row.next_start_date ?? ""),
    description: String(row.description ?? ""),
    curriculum: Array.isArray(row.curriculum) ? row.curriculum.map(String) : [],
    imageUrl: String(row.image_url ?? ""),
    active: Boolean(row.active ?? true),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export function mapGraduateFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    cohort: String(row.cohort ?? ""),
    programTitle: String(row.program_title ?? ""),
    story: String(row.story ?? ""),
    businessName: String(row.business_name ?? ""),
    photoUrl: String(row.photo_url ?? ""),
    featured: Boolean(row.featured ?? true),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export function mapEnrollmentFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    programId: String(row.program_id),
    programTitle: String(row.program_title ?? ""),
    fullName: String(row.full_name),
    phone: String(row.phone),
    email: String(row.email),
    preferredStart: String(row.preferred_start ?? ""),
    experienceLevel: String(row.experience_level ?? ""),
    note: String(row.note ?? ""),
    status: String(row.status),
    createdAt: String(row.created_at),
  };
}

export function mapTestimonialFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    authorName: String(row.author_name),
    role: String(row.role ?? "Customer"),
    quote: String(row.quote),
    rating: Number(row.rating ?? 5),
    featured: Boolean(row.featured ?? true),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

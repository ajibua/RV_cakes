import crypto from "node:crypto";
import path from "node:path";
import { env } from "../config/env";
import { getSupabase } from "../config/supabase";

const ALLOWED_FOLDERS = new Set(["products", "gallery", "programs", "graduates"]);

export async function uploadToSupabaseBucket(
  file: Express.Multer.File,
  folderInput: string
): Promise<string> {
  const folder = ALLOWED_FOLDERS.has(folderInput) ? folderInput : "products";
  const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
  const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".avif"].includes(ext) ? ext : ".jpg";
  const objectPath = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}${safeExt}`;

  const supabase = getSupabase();
  const { error } = await supabase.storage
    .from(env.supabaseBucket)
    .upload(objectPath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(env.supabaseBucket).getPublicUrl(objectPath);
  return data.publicUrl;
}

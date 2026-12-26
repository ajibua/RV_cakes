"use client";
import { useEffect, useState, type FormEvent } from "react";
import * as api from "../../lib/api";
import {
  ENROLLMENT_STATUSES,
  GALLERY_CATEGORIES,
  PRODUCT_CATEGORIES,
  type Enrollment,
  type GalleryItem,
  type Graduate,
  type Product,
  type ShopSettings,
  type Testimonial,
  type TrainingProgram,
} from "../../lib/types";

type RunAction = (fn: () => Promise<unknown>, message: string) => Promise<void>;

export function ProductsAdmin({
  products,
  run,
}: {
  products: Product[];
  run: RunAction;
}) {
  const blank = {
    id: "",
    name: "",
    category: PRODUCT_CATEGORIES[0] as string,
    description: "",
    price: "",
    available: true,
    featured: false,
    imageUrl: "",
  };
  const [draft, setDraft] = useState(blank);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const categoryOptions = Array.from(
    new Set([
      ...PRODUCT_CATEGORIES,
      ...products.map((product) => product.category.trim()).filter(Boolean),
    ])
  );
  const catalogCategories = Array.from(
    new Set(products.map((product) => product.category.trim()).filter(Boolean))
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await run(async () => {
      await api.saveProduct({
        ...draft,
        category: draft.category.trim(),
        id: draft.id || undefined,
        price: Number(draft.price || 0),
      });
      setDraft(blank);
    }, "Product saved");
  };

  return (
    <div className="grid-2" style={{ alignItems: "start" }}>
      <form className="panel" onSubmit={submit}>
        <h3>{draft.id ? "Edit product" : "Add product"}</h3>
        <label>
          Name
          <input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            required
          />
        </label>
        <label>
          Category
          <input
            list="product-category-options"
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            required
          />
          <datalist id="product-category-options">
            {categoryOptions.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          <small className="muted">Type a new section name or choose an existing one.</small>
        </label>
        <label>
          Price in naira (0 = Price on request)
          <input
            type="number"
            min="0"
            value={draft.price}
            onChange={(e) => setDraft({ ...draft, price: e.target.value })}
          />
        </label>
        <label>
          Description
          <textarea
            rows={2}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          />
        </label>
        <label>
          Photo upload (Supabase bucket / local preview)
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setUploading(true);
              setUploadError("");
              try {
                const url = await api.uploadImage(file, "products");
                setDraft((d) => ({ ...d, imageUrl: url }));
              } catch (err) {
                setUploadError(err instanceof Error ? err.message : "Photo upload failed.");
              } finally {
                setUploading(false);
              }
            }}
          />
        </label>
        {uploadError && <p className="status-banner" role="alert">{uploadError}</p>}
        {draft.imageUrl && (
          <img
            src={draft.imageUrl}
            alt={draft.name || "Product photo preview"}
            style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 12 }}
          />
        )}
        <label className="check-label">
          <input
            type="checkbox"
            checked={draft.featured}
            onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
          />
          Feature on home page
        </label>
        <div className="btn-row">
          <button className="btn btn-sm" type="submit" disabled={uploading}>
            {uploading ? "Uploading photo..." : draft.id ? "Save changes" : "Add product"}
          </button>
          {draft.id && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setDraft(blank)}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="panel">
        <h3>Menu catalog ({products.length})</h3>
        {!products.length ? (
          <p className="muted">Add your first product above to start building the menu.</p>
        ) : (
          catalogCategories.map((category) => (
            <section key={category} className="group">
              <h4>{category}</h4>
              {products.filter((product) => product.category.trim() === category).map((p) => (
                <div key={p.id} className="line">
                  <div>
                    <b>{p.name}</b>
                    <p className="muted" style={{ fontSize: 14 }}>
                      {api.naira(p.price)} {p.featured ? "Featured" : ""}
                    </p>
                  </div>
                  <div className="btn-row">
                    <button type="button" className="btn btn-outline btn-sm"
                      onClick={() => run(() => api.saveProduct({ ...p, available: !p.available }), "Availability updated")}>
                      {p.available ? "In stock" : "Sold out"}
                    </button>
                    <button type="button" className="btn btn-outline btn-sm"
                      onClick={() => setDraft({
                        id: p.id, name: p.name, category: p.category,
                        description: p.description, price: p.price ? String(p.price) : "",
                        available: p.available, featured: p.featured, imageUrl: p.imageUrl,
                      })}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-outline btn-sm"
                      onClick={() => run(() => api.deleteProduct(p.id), "Product deleted")}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </section>
          ))
        )}
      </div>
    </div>
  );
}

export function AcademyAdmin({
  programs,
  enrollments,
  run,
}: {
  programs: TrainingProgram[];
  enrollments: Enrollment[];
  run: RunAction;
}) {
  const blank = {
    id: "",
    title: "",
    level: "Beginner",
    duration: "",
    schedule: "",
    fee: "",
    nextStartDate: "",
    description: "",
    curriculumText: "",
    imageUrl: "",
    active: true,
  };
  const [draft, setDraft] = useState(blank);
  const [uploadError, setUploadError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await run(async () => {
      await api.saveProgram({
        id: draft.id || undefined,
        title: draft.title,
        level: draft.level,
        duration: draft.duration,
        schedule: draft.schedule,
        fee: Number(draft.fee || 0),
        nextStartDate: draft.nextStartDate,
        description: draft.description,
        curriculum: draft.curriculumText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: draft.imageUrl,
        active: draft.active,
      });
      setDraft(blank);
    }, "Training program saved");
  };

  return (
    <div style={{ display: "grid", gap: 28 }}>
      <div className="panel">
        <h3>Student applications ({enrollments.length})</h3>
        {enrollments.length === 0 ? (
          <p className="muted">No academy applications yet.</p>
        ) : (
          enrollments.map((enr) => (
            <div key={enr.id} className="line">
              <div>
                <b>{enr.fullName}</b> — {enr.phone} • {enr.email}
                <p className="muted" style={{ fontSize: 14 }}>
                  {enr.programTitle || enr.programId} • {enr.experienceLevel}
                  {enr.preferredStart ? ` • Start: ${enr.preferredStart}` : ""}
                </p>
                {enr.note && <p style={{ fontSize: 14 }}>{enr.note}</p>}
              </div>
              <select
                aria-label="Enrollment status"
                value={enr.status}
                onChange={(e) =>
                  run(
                    () =>
                      api.updateEnrollment({
                        ...enr,
                        status: e.target.value as Enrollment["status"],
                      }),
                    "Enrollment updated"
                  )
                }
              >
                {ENROLLMENT_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          ))
        )}
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <form className="panel" onSubmit={submit}>
          <h3>{draft.id ? "Edit program" : "Add training program"}</h3>
          <label>
            Program title
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              required
            />
          </label>
          <label>
            Level
            <select
              value={draft.level}
              onChange={(e) => setDraft({ ...draft, level: e.target.value })}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Masterclass</option>
            </select>
          </label>
          <label>
            Duration
            <input
              value={draft.duration}
              onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
              placeholder="e.g. 4 Weeks"
            />
          </label>
          <label>
            Schedule
            <input
              value={draft.schedule}
              onChange={(e) => setDraft({ ...draft, schedule: e.target.value })}
              placeholder="e.g. 10:00 AM – 2:00 PM"
            />
          </label>
          <label>
            Tuition fee (₦)
            <input
              type="number"
              min="0"
              value={draft.fee}
              onChange={(e) => setDraft({ ...draft, fee: e.target.value })}
            />
          </label>
          <label>
            Next cohort start date
            <input
              type="date"
              value={draft.nextStartDate}
              onChange={(e) => setDraft({ ...draft, nextStartDate: e.target.value })}
            />
          </label>
          <label>
            Overview
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </label>
          <label>
            Curriculum modules (one per line)
            <textarea
              rows={4}
              value={draft.curriculumText}
              onChange={(e) => setDraft({ ...draft, curriculumText: e.target.value })}
            />
          </label>
          <label>
            Cover photo
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setUploadError("");
                  try {
                    const url = await api.uploadImage(f, "programs");
                    setDraft((d) => ({ ...d, imageUrl: url }));
                  } catch (err) {
                    setUploadError(err instanceof Error ? err.message : "Photo upload failed.");
                  }
                }
              }}
            />
          </label>
          {uploadError && <p className="status-banner" role="alert">{uploadError}</p>}
          <label className="check-label">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
            />
            Visible on Academy page
          </label>
          <div className="btn-row">
            <button className="btn btn-sm" type="submit">
              {draft.id ? "Save changes" : "Add program"}
            </button>
            {draft.id && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDraft(blank)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="panel">
          <h3>Programs ({programs.length})</h3>
          {programs.map((p) => (
            <div key={p.id} className="line">
              <div>
                <b>{p.title}</b>
                <p className="muted" style={{ fontSize: 14 }}>
                  {p.level} • {api.naira(p.fee)} • {p.active ? "Active" : "Hidden"}
                </p>
              </div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setDraft({
                      id: p.id,
                      title: p.title,
                      level: p.level,
                      duration: p.duration,
                      schedule: p.schedule,
                      fee: String(p.fee || ""),
                      nextStartDate: p.nextStartDate,
                      description: p.description,
                      curriculumText: p.curriculum.join("\n"),
                      imageUrl: p.imageUrl,
                      active: p.active,
                    })
                  }
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => run(() => api.deleteProgram(p.id), "Program deleted")}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GraduatesAdmin({
  settings,
  graduates,
  run,
}: {
  settings: ShopSettings;
  graduates: Graduate[];
  run: RunAction;
}) {
  const [stats, setStats] = useState({
    studentsTaught: settings.studentsTaught,
    studentsGraduated: settings.studentsGraduated,
    cohortsCompleted: settings.cohortsCompleted,
    yearsExperience: settings.yearsExperience,
  });

  useEffect(() => {
    setStats({
      studentsTaught: settings.studentsTaught,
      studentsGraduated: settings.studentsGraduated,
      cohortsCompleted: settings.cohortsCompleted,
      yearsExperience: settings.yearsExperience,
    });
  }, [
    settings.studentsTaught,
    settings.studentsGraduated,
    settings.cohortsCompleted,
    settings.yearsExperience,
  ]);

  const blankGrad = {
    id: "",
    name: "",
    cohort: "",
    programTitle: "",
    businessName: "",
    story: "",
    photoUrl: "",
  };
  const [gradDraft, setGradDraft] = useState(blankGrad);
  const [uploadError, setUploadError] = useState("");

  return (
    <div style={{ display: "grid", gap: 28 }}>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => api.saveSettings({ ...settings, ...stats }), "Impact counters saved");
        }}
      >
        <h3>Students taught &amp; graduated counters</h3>
        <div className="grid-2">
          <label>
            Total students taught
            <input
              type="number"
              min="0"
              value={stats.studentsTaught}
              onChange={(e) =>
                setStats({ ...stats, studentsTaught: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Students graduated
            <input
              type="number"
              min="0"
              value={stats.studentsGraduated}
              onChange={(e) =>
                setStats({ ...stats, studentsGraduated: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Cohorts completed
            <input
              type="number"
              min="0"
              value={stats.cohortsCompleted}
              onChange={(e) =>
                setStats({ ...stats, cohortsCompleted: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Years of craft
            <input
              type="number"
              min="0"
              value={stats.yearsExperience}
              onChange={(e) =>
                setStats({ ...stats, yearsExperience: Number(e.target.value) })
              }
            />
          </label>
        </div>
        <button className="btn btn-sm" type="submit" style={{ width: "fit-content" }}>
          Save impact stats
        </button>
      </form>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await api.saveGraduate({
                ...gradDraft,
                id: gradDraft.id || undefined,
              });
              setGradDraft(blankGrad);
            }, "Graduate saved");
          }}
        >
          <h3>{gradDraft.id ? "Edit graduate" : "Add graduate showcase"}</h3>
          <label>
            Graduate name
            <input
              value={gradDraft.name}
              onChange={(e) => setGradDraft({ ...gradDraft, name: e.target.value })}
              required
            />
          </label>
          <label>
            Cohort (e.g. Cohort 28)
            <input
              value={gradDraft.cohort}
              onChange={(e) => setGradDraft({ ...gradDraft, cohort: e.target.value })}
            />
          </label>
          <label>
            Program completed
            <input
              value={gradDraft.programTitle}
              onChange={(e) =>
                setGradDraft({ ...gradDraft, programTitle: e.target.value })
              }
            />
          </label>
          <label>
            Bakery / brand launched
            <input
              value={gradDraft.businessName}
              onChange={(e) =>
                setGradDraft({ ...gradDraft, businessName: e.target.value })
              }
            />
          </label>
          <label>
            Graduate story
            <textarea
              rows={3}
              value={gradDraft.story}
              onChange={(e) => setGradDraft({ ...gradDraft, story: e.target.value })}
            />
          </label>
          <label>
            Graduate photo
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setUploadError("");
                  try {
                    const url = await api.uploadImage(f, "graduates");
                    setGradDraft((d) => ({ ...d, photoUrl: url }));
                  } catch (err) {
                    setUploadError(err instanceof Error ? err.message : "Photo upload failed.");
                  }
                }
              }}
            />
          </label>
          {uploadError && <p className="status-banner" role="alert">{uploadError}</p>}
          <div className="btn-row">
            <button className="btn btn-sm" type="submit">
              {gradDraft.id ? "Save changes" : "Add graduate"}
            </button>
            {gradDraft.id && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setGradDraft(blankGrad)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="panel">
          <h3>Graduate showcase ({graduates.length})</h3>
          {graduates.map((g) => (
            <div key={g.id} className="line">
              <div>
                <b>{g.name}</b> ({g.cohort})
                <p className="muted" style={{ fontSize: 14 }}>
                  {g.businessName || g.programTitle}
                </p>
              </div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setGradDraft({
                      id: g.id,
                      name: g.name,
                      cohort: g.cohort,
                      programTitle: g.programTitle,
                      businessName: g.businessName,
                      story: g.story,
                      photoUrl: g.photoUrl,
                    })
                  }
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => run(() => api.deleteGraduate(g.id), "Graduate removed")}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GalleryReviewsAdmin({
  gallery,
  testimonials,
  run,
}: {
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  run: RunAction;
}) {
  const blankGal = {
    id: "",
    title: "",
    category: GALLERY_CATEGORIES[0] as string,
    caption: "",
    imageUrl: "",
  };
  const [galDraft, setGalDraft] = useState(blankGal);
  const [uploadError, setUploadError] = useState("");

  const blankRev = { id: "", authorName: "", role: "Customer", quote: "", rating: "5" };
  const [revDraft, setRevDraft] = useState(blankRev);

  return (
    <div style={{ display: "grid", gap: 28 }}>
      <div className="grid-2" style={{ alignItems: "start" }}>
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await api.saveGalleryItem({
                ...galDraft,
                id: galDraft.id || undefined,
              });
              setGalDraft(blankGal);
            }, "Gallery item saved");
          }}
        >
          <h3>{galDraft.id ? "Edit gallery item" : "Add cake / event photo"}</h3>
          <label>
            Title
            <input
              value={galDraft.title}
              onChange={(e) => setGalDraft({ ...galDraft, title: e.target.value })}
              required
            />
          </label>
          <label>
            Category
            <select
              value={galDraft.category}
              onChange={(e) => setGalDraft({ ...galDraft, category: e.target.value })}
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Caption
            <textarea
              rows={2}
              value={galDraft.caption}
              onChange={(e) => setGalDraft({ ...galDraft, caption: e.target.value })}
            />
          </label>
          <label>
            Image upload
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setUploadError("");
                  try {
                    const url = await api.uploadImage(f, "gallery");
                    setGalDraft((d) => ({ ...d, imageUrl: url }));
                  } catch (err) {
                    setUploadError(err instanceof Error ? err.message : "Photo upload failed.");
                  }
                }
              }}
            />
          </label>
          {uploadError && <p className="status-banner" role="alert">{uploadError}</p>}
          <button className="btn btn-sm" type="submit">
            {galDraft.id ? "Save photo" : "Add to gallery"}
          </button>
        </form>

        <div className="panel">
          <h3>Gallery ({gallery.length})</h3>
          {gallery.map((g) => (
            <div key={g.id} className="line">
              <div>
                <b>{g.title}</b>
                <p className="muted" style={{ fontSize: 14 }}>
                  {g.category}
                </p>
              </div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setGalDraft({
                      id: g.id,
                      title: g.title,
                      category: g.category,
                      caption: g.caption,
                      imageUrl: g.imageUrl,
                    })
                  }
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => run(() => api.deleteGalleryItem(g.id), "Gallery item deleted")}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await api.saveTestimonial({
                ...revDraft,
                id: revDraft.id || undefined,
                rating: Number(revDraft.rating || 5),
              });
              setRevDraft(blankRev);
            }, "Review saved");
          }}
        >
          <h3>Add customer or graduate review</h3>
          <label>
            Author name
            <input
              value={revDraft.authorName}
              onChange={(e) => setRevDraft({ ...revDraft, authorName: e.target.value })}
              required
            />
          </label>
          <label>
            Role
            <select
              value={revDraft.role}
              onChange={(e) => setRevDraft({ ...revDraft, role: e.target.value })}
            >
              <option>Customer</option>
              <option>Graduate</option>
            </select>
          </label>
          <label>
            Quote
            <textarea
              rows={3}
              value={revDraft.quote}
              onChange={(e) => setRevDraft({ ...revDraft, quote: e.target.value })}
              required
            />
          </label>
          <button className="btn btn-sm" type="submit">
            Save review
          </button>
        </form>

        <div className="panel">
          <h3>Reviews ({testimonials.length})</h3>
          {testimonials.map((t) => (
            <div key={t.id} className="line">
              <div>
                <b>{t.authorName}</b> ({t.role})
                <p className="muted" style={{ fontSize: 14 }}>
                  “{t.quote}”
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => run(() => api.deleteTestimonial(t.id), "Review removed")}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CompanySettingsAdmin({
  settings,
  run,
}: {
  settings: ShopSettings;
  run: RunAction;
}) {
  const [form, setForm] = useState<ShopSettings>(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => api.saveSettings(form), "Company profile & hours saved");
      }}
    >
      <h3>Company profile, notifications &amp; opening hours</h3>
      <div className="grid-2">
        <label>
          Company name
          <input
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          />
        </label>
        <label>
          Contact email
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Phone number
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </label>
        <label>
          Telegram handle (for customer direct chat)
          <input
            value={form.telegramHandle}
            onChange={(e) => setForm({ ...form, telegramHandle: e.target.value })}
            placeholder="@rvcakesbot"
          />
        </label>
        <label>
          Instagram handle
          <input
            value={form.instagram}
            onChange={(e) => setForm({ ...form, instagram: e.target.value })}
          />
        </label>
        <label>
          Kitchen / store address
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </label>
        <label>
          Opens
          <input
            type="time"
            value={form.openTime}
            onChange={(e) => setForm({ ...form, openTime: e.target.value })}
          />
        </label>
        <label>
          Closes
          <input
            type="time"
            value={form.closeTime}
            onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
          />
        </label>
      </div>

      <label>
        Tagline
        <input
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
        />
      </label>
      <label>
        Company story
        <textarea
          rows={3}
          value={form.story}
          onChange={(e) => setForm({ ...form, story: e.target.value })}
        />
      </label>
      <label>
        Mission statement
        <textarea
          rows={2}
          value={form.mission}
          onChange={(e) => setForm({ ...form, mission: e.target.value })}
        />
      </label>
      <label className="check-label">
        <input
          type="checkbox"
          checked={form.acceptingOrders}
          onChange={(e) => setForm({ ...form, acceptingOrders: e.target.checked })}
        />
        Currently accepting customer orders
      </label>
      <button className="btn btn-sm" type="submit" style={{ width: "fit-content" }}>
        Save company settings
      </button>
    </form>
  );
}

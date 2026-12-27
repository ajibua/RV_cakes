"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useCart } from "../../components/CartContext";
import { CountUp, Reveal } from "../../components/Motion";
import {
  createEnrollment,
  getGraduates,
  getPrograms,
  isRemoteApiConfigured,
  naira,
} from "../../lib/api";
import type { Graduate, TrainingProgram } from "../../lib/types";

export default function AcademyPage() {
  const { settings } = useCart();
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [graduates, setGraduates] = useState<Graduate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadAcademy = useCallback(async () => {
    try {
      const [programList, graduateList] = await Promise.all([
        getPrograms(),
        getGraduates(),
      ]);
      setPrograms(programList);
      setGraduates(graduateList);
      setSelectedProgramId((prev) =>
        prev && programList.some((p) => p.id === prev)
          ? prev
          : programList[0]?.id || ""
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAcademy();
    if (!isRemoteApiConfigured()) return;

    const onFocus = () => loadAcademy();
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(loadAcademy, 30_000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [loadAcademy]);

  const handleEnroll = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProgramId) {
      setFeedback("Please wait until classes are added before applying.");
      return;
    }
    setSubmitting(true);
    setFeedback("");
    const form = e.currentTarget;
    const data = new FormData(form);
    const chosen = programs.find((p) => p.id === selectedProgramId);
    try {
      await createEnrollment({
        programId: selectedProgramId,
        programTitle: chosen?.title || "",
        fullName: String(data.get("fullName") || ""),
        phone: String(data.get("phone") || ""),
        email: String(data.get("email") || ""),
        preferredStart: String(data.get("preferredStart") || ""),
        experienceLevel: String(data.get("experienceLevel") || "Complete beginner"),
        note: String(data.get("note") || ""),
      });
      form.reset();
      setFeedback(
        `We got your form for ${chosen?.title || "our baking class"}! Our team will call or email you soon.`
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not send your form.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="w page-hero">
        <span className="eyebrow">RV Baking School</span>
        <h1>Learn to bake and sell with confidence.</h1>
        <p>
          Small, hands-on classes where you bake, decorate, price your treats, and leave
          with real skills.
        </p>
      </section>

      <section className="band section-spacious">
        <div className="w">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">Our Numbers</span>
                <h2>Real students, real results.</h2>
              </div>
              <a className="btn btn-outline" href="#apply">
                Join next class ↓
              </a>
            </div>
          </Reveal>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-num">
                <CountUp value={settings.studentsTaught} />
              </span>
              <span className="stat-label">Students taught</span>
            </div>
            <div className="stat-card">
              <span className="stat-num">
                <CountUp value={settings.studentsGraduated} />
              </span>
              <span className="stat-label">Graduates</span>
            </div>
            <div className="stat-card">
              <span className="stat-num">
                <CountUp value={settings.cohortsCompleted} />
              </span>
              <span className="stat-label">Classes finished</span>
            </div>
            <div className="stat-card">
              <span className="stat-num">
                {settings.studentsTaught > 0 ? (
                  <CountUp
                    value={Math.round(
                      (settings.studentsGraduated / settings.studentsTaught) * 100
                    )}
                    suffix="%"
                  />
                ) : (
                  "—"
                )}
              </span>
              <span className="stat-label">Finished the course</span>
            </div>
          </div>
        </div>
      </section>

      <section className="w section-spacious">
        <Reveal>
          <div className="section-head-stack">
            <span className="eyebrow">Our Classes</span>
            <h2>Pick a class that fits you.</h2>
            <p className="muted">
              We provide baking tools, ingredients, recipe notes, and a certificate in class.
            </p>
          </div>
        </Reveal>

        {loading ? (
          <div className="panel">
            <p className="muted">Loading classes...</p>
          </div>
        ) : programs.length === 0 ? (
          <div className="panel">
            <p className="muted">
              No classes added yet. Classes added in the Admin page will show up here.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {programs.map((prog, index) => (
              <Reveal key={prog.id} delay={index * 70} variant="scale">
                <article className="panel" style={{ height: "100%" }}>
                {prog.imageUrl && (
                  <img
                    src={prog.imageUrl}
                    alt={prog.title}
                    style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover", borderRadius: 12 }}
                  />
                )}
                <div className="program-meta">
                  <span className="pill">{prog.level}</span>
                  <span className="pill pill-gold">{naira(prog.fee)}</span>
                </div>
                <h3>{prog.title}</h3>
                <p className="muted" style={{ fontSize: 14 }}>
                  {prog.duration}
                  {prog.schedule ? ` • ${prog.schedule}` : ""}
                </p>
                {prog.nextStartDate && (
                  <p style={{ fontSize: 14 }}>
                    <b>Next start date:</b> {prog.nextStartDate}
                  </p>
                )}
                <p style={{ fontSize: 15 }}>{prog.description}</p>

                {prog.curriculum.length > 0 && (
                  <div>
                    <b style={{ fontSize: 14 }}>What you’ll learn:</b>
                    <ul className="curriculum-list" style={{ marginTop: 6 }}>
                      {prog.curriculum.map((mod, idx) => (
                        <li key={idx}>{mod}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <a
                  href="#apply"
                  className="btn btn-sm btn-shine"
                  onClick={() => setSelectedProgramId(prog.id)}
                >
                  Apply for this class
                </a>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="section-tinted section-spacious" id="graduates">
        <div className="w">
          <Reveal>
            <div className="section-head-stack">
              <span className="eyebrow">Graduates</span>
              <h2>Students we trained and graduated.</h2>
              <p className="muted">
                {settings.studentsGraduated > 0
                  ? `Meet some of the ${settings.studentsGraduated} bakers who trained at RV and now run their own cake brands.`
                  : "Stories from students who learned to bake with us."}
              </p>
            </div>
          </Reveal>

          {graduates.length === 0 ? (
            <Reveal variant="fade">
              <div className="panel">
                <p className="muted">
                  Graduate stories added in the Admin page will show up here.
                </p>
              </div>
            </Reveal>
          ) : (
            <div className="grid-3">
              {graduates.map((grad, index) => (
                <Reveal key={grad.id} delay={index * 70} variant="scale">
                  <article className="panel interactive-panel" style={{ height: "100%" }}>
                    {grad.photoUrl && (
                      <img
                        src={grad.photoUrl}
                        alt={grad.name}
                        loading="lazy"
                        style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover", borderRadius: 12 }}
                      />
                    )}
                    <div className="program-meta">
                      {grad.cohort && <span className="pill">{grad.cohort}</span>}
                      {grad.businessName && (
                        <span className="pill pill-gold">{grad.businessName}</span>
                      )}
                    </div>
                    <h3>{grad.name}</h3>
                    {grad.programTitle && (
                      <p className="muted" style={{ fontSize: 14 }}>
                        {grad.programTitle}
                      </p>
                    )}
                    {grad.story && <p style={{ fontSize: 15 }}>{grad.story}</p>}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="w section-spacious" id="apply">
        <div className="order">
          <Reveal>
            <div>
              <span className="eyebrow">Sign Up</span>
              <h2>Save your seat in the next class.</h2>
              <p className="muted" style={{ marginBottom: 22 }}>
                Fill out the form and we will reach out by phone or email with the class
                details.
              </p>
              <ol className="steps" style={{ color: "var(--ink)" }}>
                <li style={{ borderTopColor: "var(--line)" }}>
                  Pick a class and start date.
                </li>
                <li style={{ borderTopColor: "var(--line)" }}>
                  Get your class guide and confirmation.
                </li>
                <li style={{ borderTopColor: "var(--line)" }}>
                  Come learn in the kitchen and graduate.
                </li>
              </ol>
            </div>
          </Reveal>

          <Reveal delay={100} variant="scale">
            <form className="panel" onSubmit={handleEnroll}>
            <label>
              Pick a class
              <select
                value={selectedProgramId}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                required
                disabled={programs.length === 0}
              >
                {programs.length === 0 ? (
                  <option value="">No classes added yet</option>
                ) : (
                  programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({naira(p.fee)})
                    </option>
                  ))
                )}
              </select>
            </label>
            <label>
              Your full name
              <input name="fullName" required placeholder="Your full name" />
            </label>
            <label>
              Phone number
              <input name="phone" type="tel" required placeholder="e.g. 0803 123 4567" />
            </label>
            <label>
              Email address
              <input name="email" type="email" required placeholder="you@example.com" />
            </label>
            <label>
              Preferred start date
              <input name="preferredStart" type="date" />
            </label>
            <label>
              How much do you bake right now?
              <select name="experienceLevel">
                <option>Complete beginner</option>
                <option>I bake at home and want to go pro</option>
                <option>I already bake and want more skills</option>
              </select>
            </label>
            <label>
              Anything you want us to know?
              <textarea
                name="note"
                rows={3}
                placeholder="Tell us what you want to learn or ask any question..."
              />
            </label>
            <button
              className="btn btn-shine"
              type="submit"
              disabled={submitting || programs.length === 0}
            >
              {submitting ? "Sending..." : "Send application"}
            </button>
            {feedback && (
              <p role="status" className="status-banner filter-fade">
                {feedback}
              </p>
            )}
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}

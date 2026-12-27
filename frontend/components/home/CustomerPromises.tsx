import { Reveal } from "../Motion";

const PROMISES = [
  {
    num: "01",
    title: "Fresh every single day",
    desc: "We bake in small batches using real butter, fresh eggs, and real fruit—never stale shelf stock.",
  },
  {
    num: "02",
    title: "Made the way you want",
    desc: "Choose your cake flavours, frosting colours, and custom writing so it matches your event.",
  },
  {
    num: "03",
    title: "Live order tracking",
    desc: "Get an order code right at checkout and check when your order is confirmed, baking, and ready.",
  },
  {
    num: "04",
    title: "Pickup or delivery",
    desc: "Pick up warm from our shop or let us deliver straight to your home, office, or party.",
  },
];

export default function CustomerPromises() {
  return (
    <section className="section-tinted section-spacious" aria-labelledby="promises-heading">
      <div className="w">
        <Reveal>
          <div className="section-head-stack">
            <span className="eyebrow">Why Choose RV</span>
            <h2 id="promises-heading">What you get with every order.</h2>
            <p className="muted">
              Good food, clear updates, and zero stress—whether you are buying one snack box
              or planning a wedding.
            </p>
          </div>
        </Reveal>

        <div className="promise-grid">
          {PROMISES.map((item, index) => (
            <Reveal key={item.num} delay={index * 75} variant="scale">
              <article className="promise-card">
                <span className="promise-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p className="muted">{item.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

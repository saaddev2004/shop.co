import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiArrowRight, FiArrowLeft, FiArrowDown } from "react-icons/fi";
import { motion, useReducedMotion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useProducts } from "../../Context/ProductContext";
import { Grid } from "../../components/ProductCard/ProductCard";
import { newest } from "../../data/looks";

const chapters = [
  [
    "highland",
    "Highland",
    "Reverie",
    "Autumn / Winter",
    "Shop the collection",
    "/shop",
    "A windswept portrait above the valley",
  ],
  [
    "field-1",
    "Denim",
    "Studies",
    "The denim edit",
    "Shop denim",
    "/shop?category=Jeans",
    "Washed denim in tall grass",
  ],
  [
    "field-3",
    "Soft",
    "Form",
    "The knit edit",
    "Shop knitwear",
    "/shop?category=Sweaters",
    "Knitwear on sunlit granite",
  ],
];
function Campaign() {
  const [at, set] = useState(0),
    ref = useRef(null),
    start = useRef(null);
  const [art, first, last, label, cta, url, alt] = chapters[at];
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const offset = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  function step(by) {
    set((n) => (n + by + chapters.length) % chapters.length);
  }
  return (
    <section
      ref={ref}
      className={"scene chapter-" + at}
      aria-label="Featured collections"
      onTouchStart={(e) => {
        start.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const t = e.changedTouches[0],
          d = t.clientX - start.current.clientX;
        if (Math.abs(d) > 65 && Math.abs(t.clientY - start.current.clientY) < 45) step(d < 0 ? 1 : -1);
        start.current = null;
      }}
    >
      <motion.div className="scene-art" style={{ y: reduced ? 0 : offset }}>
        <AnimatePresence initial={false}>
          <motion.div
            className={"frame frame-" + at}
            key={art}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.62 }}
          >
            <img fetchPriority="high" src={"/atelier/" + art + ".webp"} alt={alt} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="caption" key={art} aria-live="polite">
        <div className="eyebrow">{label}</div>
        <h1>
          {first}
          <em>{last}</em>
        </h1>
        <Link to={url}>
          {cta} <FiArrowRight />
        </Link>
      </div>
      <div className="scene-base">
        <div className="folio">
          <span>0{at + 1}</span>
          {chapters.map((c, i) => (
            <button
              aria-label={"Show " + c[1] + " " + c[2]}
              key={i}
              onClick={() => set(i)}
              aria-current={at === i}
            />
          ))}
          <span>03</span>
        </div>
        <a href="#New-Arrivals" className="discover">
          Scroll to explore <FiArrowDown />
        </a>
        <div className="turn">
          {[-1, 1].map((by) => (
            <button
              key={by}
              className="icon"
              aria-label={(by < 0 ? "Previous" : "Next") + " campaign"}
              onClick={() => step(by)}
            >
              {by < 0 ? <FiArrowLeft /> : <FiArrowRight />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Edit({ title, items, url, label = "View all", id }) {
  return (
    <section id={id} className="wrap edit">
      <div className="between sectitle">
        <h2>{title}</h2>
        <Link className="under" to={url}>
          {label}
          <FiArrowUpRight />
        </Link>
      </div>
      <Grid items={items} />
    </section>
  );
}
function Stories() {
  return (
    <section className="stories wrap" aria-label="Shop by category">
      {[
        ["Jackets", "Outerwear", 0],
        ["Shirts", "Shirting", 2],
        ["Jeans", "Denim", 1],
        ["Sweaters", "Knitwear", 3],
      ].map(([category, title, n], i) => (
        <motion.div
          key={title}
          initial={{ y: 24 }}
          whileInView={{ y: 0 }}
          transition={{ duration: 0.8, delay: (i % 2) * 0.1 }}
          viewport={{ once: true }}
        >
          <Link to={"/shop?category=" + category}>
            <img loading="lazy" src={"/atelier/field-" + n + ".webp"} alt="" />
            <h2>
              {title} <FiArrowUpRight />
            </h2>
          </Link>
        </motion.div>
      ))}
    </section>
  );
}
export default function Home() {
  const { products } = useProducts();
  const sorted = newest(products);
  const sale = products.filter((p) => p.isOnSale);
  const chosen = ["Jackets", "Shirts", "Jeans", "Sweaters"]
    .map((c) => sorted.find((p) => p.category === c))
    .filter(Boolean);
  const edit = [...new Set([...sorted.filter((p) => p.isNewArrival), ...chosen, ...sorted])];
  return (
    <main>
      <Campaign />
      <Edit
        id="New-Arrivals"
        title={
          <>
            New <em>Arrivals</em>
          </>
        }
        items={edit.slice(0, 4)}
        url="/shop?sort=new"
        label="Shop all"
      />
      <Stories />
      {sale.length > 0 && (
        <Edit
          id="On-Sale"
          title={
            <>
              On <em>Sale</em>
            </>
          }
          items={sale.slice(0, 4)}
          url="/shop?sale=1"
        />
      )}
    </main>
  );
}

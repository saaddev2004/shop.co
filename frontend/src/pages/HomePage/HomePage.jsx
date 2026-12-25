import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { motion } from "framer-motion";
import { useProducts } from "../../Context/ProductContext";
import { Grid } from "../../components/ProductCard/ProductCard";
import { newest } from "../../data/looks";
const campaigns = [
  [
    "campaign",
    "Off duty",
    "Collection 01",
    "Shop the collection",
    "/shop",
    "Two models in technical outerwear against concrete",
  ],
  [
    "14",
    "In denim",
    "Material study 02",
    "Shop denim",
    "/shop?category=Jeans",
    "Detail of indigo denim",
  ],
  [
    "15",
    "On rotation",
    "Essentials 03",
    "Shop tees",
    "/shop?category=T-Shirts",
    "Oversized athletic tee",
  ],
];
function Campaign() {
  const [at, set] = useState(0);
  const [img, title, label, cta, url, alt] = campaigns[at];
  return (
    <section className={"campaign shot" + at} aria-label="Featured collections">
      <img key={img} fetchPriority="high" src={"/look/" + img + ".webp"} alt={alt} />
      <div className="hero-copy" key={title} aria-live="polite">
        <div className="eyebrow">
          <i />
          {label}
        </div>
        <h1>
          {title}
          <span>.</span>
        </h1>
        <Link className="action" to={url}>
          {cta}
          <FiArrowUpRight />
        </Link>
      </div>
      <div className="pager">
        <span>0{at + 1}</span>
        <div>
          {campaigns.map((c, i) => (
            <button key={i} aria-current={at === i} aria-label={"Show " + c[1]} onClick={() => set(i)} />
          ))}
        </div>
        <span>03</span>
      </div>
      <div className="arrows">
        <button className="icon" onClick={() => set((at + 2) % 3)} aria-label="Previous campaign">
          <FiArrowLeft />
        </button>
        <button className="icon" onClick={() => set((at + 1) % 3)} aria-label="Next campaign">
          <FiArrowRight />
        </button>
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
export default function Home() {
  const { products } = useProducts();
  const sale = products.filter((p) => p.isOnSale);
  const sorted = newest(products);
  const featured = sorted.filter((p) => p.isNewArrival);
  const picks = sorted.filter(
    (p, i) => !p.isOnSale && sorted.findIndex((q) => q.category === p.category && !q.isOnSale) === i,
  );
  const arrivals = [
    ...new Set([...featured, ...picks, ...sorted.filter((p) => !p.isOnSale), ...sorted]),
  ];
  return (
    <main>
      <Campaign />
      <Edit
        id="New-Arrivals"
        title="New in"
        items={arrivals.slice(0, 4)}
        url="/shop?sort=new"
        label="Shop all"
      />
      <div className="stories">
        {[
          ["15", "Graphic tees", "T-Shirts"],
          ["14", "Denim", "Jeans"],
          ["16", "Polo shirts", "T-Shirts"],
        ].map(([n, t, c]) => (
          <motion.div
            key={t}
            initial={{ y: 24 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
          >
            <Link to={"/shop?category=" + c + (n === "16" ? "&q=polo" : "")}>
              <img src={"/look/" + n + ".webp"} loading="lazy" alt="" />
              <h2>
                {t} <FiArrowUpRight />
              </h2>
            </Link>
          </motion.div>
        ))}
      </div>
      {sale.length > 0 && (
        <Edit id="On-Sale" title="On sale" items={sale.slice(0, 4)} url="/shop?sale=1" />
      )}
    </main>
  );
}

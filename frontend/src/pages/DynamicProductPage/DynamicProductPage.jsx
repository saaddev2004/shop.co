import { useParams, Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { useProducts } from "../../Context/ProductContext";
import { Grid } from "../../components/ProductCard/ProductCard";
import ProductDetails from "../../components/ProductDetails/ProductDetails";
import { Empty } from "../../components/Shared";
import { units } from "../../data/looks";

export default function Product() {
  const { id } = useParams(),
    { products, loading, failed } = useProducts();
  const product = products.find((p) => String(p.id) === id);
  if (loading) return <div className="zero">Loading piece…</div>;
  if (!product) return <Empty title={failed ? "Catalog unavailable" : "Piece unavailable"} />;
  const items = products.filter((p) => p.id !== id && units(p) > 0);
  const other = [
    ...new Map(
      items.filter((p) => p.category !== product.category).map((p) => [p.category, p]),
    ).values(),
  ];
  const match = [...new Set([...other, ...items])].slice(0, 4);
  return (
    <main className="collection-page">
      <ProductDetails key={id} product={product} />
      {!!match.length && (
        <section className="pairings wrap">
          <div className="between sectitle">
            <h2>
              Complete <em>the look</em>
            </h2>
            <Link className="under" to="/shop">
              Shop all <FiArrowUpRight />
            </Link>
          </div>
          <Grid items={match} />
        </section>
      )}
    </main>
  );
}

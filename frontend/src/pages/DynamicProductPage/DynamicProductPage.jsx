import { useParams } from "react-router-dom";
import { useProducts } from "../../Context/ProductContext";
import { Edit } from "../HomePage/HomePage";
import ProductDetails from "../../components/ProductDetails/ProductDetails";
import { Empty } from "../../components/Shared";
export default function Product() {
  const { id } = useParams(),
    { products, loading, failed } = useProducts();
  const product = products.find((p) => String(p.id) === id);
  if (loading) return <div className="zero">Loading piece…</div>;
  if (!product) return <Empty title={failed ? "Catalog unavailable" : "Piece unavailable"} />;
  const other = products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);
  return (
    <main>
      <ProductDetails key={id} product={product} />
      {other.length > 0 && <Edit title="Wear with" url="/shop" items={other} />}
    </main>
  );
}

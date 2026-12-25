import { useContext } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiX } from "react-icons/fi";
import { CartContext } from "../../Context/CartContext";
import { useProducts } from "../../Context/ProductContext";
import { useSettings } from "../../Context/SettingsContext";
import { photo } from "../../data/looks";
import { Quantity } from "../../components/ProductDetails/ProductDetails";
import { Empty } from "../../components/Shared";
export function useBag() {
  const cart = useContext(CartContext),
    { products, loading } = useProducts(),
    { settings, money } = useSettings();
  const lines = cart.items.map((i) => {
    const p = products.find((p) => p.id === i.id);
    return {
      ...i,
      price: p?.price ?? i.price,
      name: p?.name ?? i.name,
      image: photo(p, i.selectedColor),
      max: Number(p?.colorStock?.[i.selectedColor]?.[i.selectedSize] || 0),
    };
  });
  const subtotal = lines.reduce((s, i) => s + i.quantity * i.price, 0);
  const discount = Math.round(subtotal * settings.discountPercent) / 100;
  const deliveryFee = Number(settings.deliveryFee);
  return {
    ...cart,
    lines,
    money,
    loading,
    invalid: loading || lines.some((i) => i.quantity > i.max),
    totals: {
      subtotal,
      discount,
      deliveryFee,
      total: Math.round((subtotal - discount + deliveryFee) * 100) / 100,
    },
  };
}
export function Summary({ bag, children }) {
  const { money, totals } = bag;
  return (
    <aside className="summary">
      <h2>Order summary</h2>
      {children}
      <div className="between">
        Subtotal <span>{money(totals.subtotal)}</span>
      </div>
      {!!totals.discount && (
        <div className="between">
          Discount <span>− {money(totals.discount)}</span>
        </div>
      )}
      <div className="between">
        Delivery <span>{money(totals.deliveryFee)}</span>
      </div>
      <div className="between grand">
        Total <strong>{money(totals.total)}</strong>
      </div>
    </aside>
  );
}
export function Line({ item: i, index, bag, editable }) {
  return (
    <div className="line">
      {i.image && (
        <Link to={"/product/" + i.id}>
          <img src={i.image} alt={i.name} />
        </Link>
      )}
      <div>
        <div className="between">
          <h3>{i.name}</h3>
          {editable && (
            <button
              className="icon"
              aria-label={"Remove " + i.name}
              onClick={() => bag.removeFromCart(index)}
            >
              <FiX />
            </button>
          )}
        </div>
        <small>
          Size {i.selectedSize} · <i style={{ background: i.selectedColor }} />{" "}
          {!editable && " × " + i.quantity}
        </small>
        <div className="between">
          {editable && <Quantity value={i.quantity} max={i.max} set={(n) => bag.updateQty(index, n)} />}
          <b>{bag.money(i.price * i.quantity)}</b>
        </div>
        {!bag.loading && i.max < i.quantity && (
          <p role="alert">
            {i.max ? "Only " + i.max + " left. Reduce quantity." : "Unavailable. Remove from bag."}
          </p>
        )}
      </div>
    </div>
  );
}
export default function Cart() {
  const bag = useBag();
  if (!bag.lines.length)
    return <Empty title="Your bag is empty" body="Find your next everyday piece." />;
  return (
    <main className="wrap shopping">
      <h1>
        Shopping bag <sup>({bag.totalQty})</sup>
      </h1>
      <div className="checkout-grid">
        <div>
          {bag.lines.map((i, j) => (
            <Line key={j} item={i} index={j} bag={bag} editable />
          ))}
          <Link to="/shop" className="under">
            Continue shopping
          </Link>
        </div>
        <div>
          <Summary bag={bag} />
          {!bag.invalid && (
            <Link className="action wide" to="/checkout">
              Checkout <FiArrowRight />
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

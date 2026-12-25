import { useState } from "react";
import { FiArrowLeft, FiX, FiUpload, FiPlus } from "react-icons/fi";
import imageCompression from "browser-image-compression";
import Cropper from "react-easy-crop";
import { categories } from "../../../data/products";
import { useProducts } from "../../../Context/ProductContext";
import { getCroppedImg } from "../../../utils/cropImage";
import { Sheet } from "../../../components/Shared";

function originalPhotos(p) {
  if (!p) return [];
  const list = (p.allImages || []).map((i) => (typeof i === "string" ? { url: i, color: null } : i));
  if (p.image && !list.some((i) => i.url === p.image))
    list.unshift({ url: p.image, color: p.colors?.[0] || null });
  return [...list].sort((a, b) => Number(b.url === p.image) - Number(a.url === p.image));
}
function Crop({ src, close, save }) {
  const [crop, move] = useState({ x: 0, y: 0 }),
    [zoom, scale] = useState(1),
    [area, select] = useState(null),
    [error, warn] = useState("");
  return (
    <Sheet title="Crop image" close={close}>
      <div className="cropper">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={4 / 5}
          onCropChange={move}
          onZoomChange={scale}
          onCropComplete={(_, rect) => select(rect)}
        />
      </div>
      <input
        aria-label="Zoom"
        type="range"
        min="1"
        max="3"
        step=".05"
        value={zoom}
        onChange={(e) => scale(+e.target.value)}
      />
      <p role="alert">{error}</p>
      <button
        type="button"
        className="action wide"
        disabled={!area}
        onClick={async () => {
          try {
            const url = await getCroppedImg(src, area);
            if (!url) throw Error();
            save(url);
          } catch {
            warn("Could not crop this image.");
          }
        }}
      >
        Use crop
      </button>
    </Sheet>
  );
}
export default function EditorTab({ product: p, exit, notify }) {
  const { addProduct, updateProduct } = useProducts();
  const [images, setImages] = useState(() => originalPhotos(p)),
    [editing, crop] = useState(null);
  const [color, choose] = useState("#000000"),
    [colors, palette] = useState(p?.colors || []),
    [stock, inventory] = useState(p?.colorStock || {});
  const [pending, busy] = useState(false),
    [error, warn] = useState("");
  function add() {
    if (colors.includes(color)) return;
    palette([...colors, color]);
    inventory({ ...stock, [color]: { S: 0, M: 0, L: 0, XL: 0 } });
    if (!colors.length) setImages(images.map((i) => ({ ...i, color })));
  }
  function remove(c) {
    const next = { ...stock };
    delete next[c];
    inventory(next);
    palette(colors.filter((x) => x !== c));
    setImages(images.map((i) => (i.color === c ? { ...i, color: null } : i)));
  }
  function change(n, data) {
    setImages(images.map((i, j) => (n === j ? { ...i, ...data } : i)));
  }
  async function upload(e) {
    const files = [...e.target.files];
    e.target.value = "";
    busy(true);
    warn("");
    try {
      const added = await Promise.all(
        files.map(async (file) => {
          const img = await imageCompression(file, {
            maxSizeMB: 0.3,
            maxWidthOrHeight: 1400,
            useWebWorker: false,
          });
          return { url: await imageCompression.getDataUrlFromFile(img), color: colors[0] || null };
        }),
      );
      setImages((old) => [...old, ...added]);
    } catch {
      warn("Unable to read the selected files. Try a smaller image.");
    } finally {
      busy(false);
    }
  }
  async function save(e) {
    e.preventDefault();
    if (pending) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (!values.name.trim()) return warn("Enter a product name.");
    if (!images.length || !colors.length) return warn("Add at least one colour and one image.");
    if (colors.length > 1 && colors.some((c) => !images.some((i) => i.color === c)))
      return warn("Assign a photo to every colour.");
    const payload = {
      ...values,
      name: values.name.trim(),
      price: +values.price,
      oldPrice: values.oldPrice ? +values.oldPrice : null,
      isOnSale: !!values.isOnSale,
      isNewArrival: !!values.isNewArrival,
      colors,
      colorStock: stock,
      allImages: images,
      image: images[0].url,
    };
    busy(true);
    const result = await (p ? updateProduct(p.id, payload) : addProduct(payload));
    busy(false);
    if (result?.success) {
      notify(p ? "Changes saved" : "Product added");
      exit();
    } else warn(result?.message || "Could not save this product.");
  }
  return (
    <>
      <div className="studio-title between">
        <h1>
          {p ? "Edit product" : "Add product"}
          <span>.</span>
        </h1>
        <button className="text-btn" onClick={exit}>
          <FiArrowLeft /> Inventory
        </button>
      </div>
      <form className="editor" onSubmit={save}>
        <div>
          <section className="panel preferences">
            <h2>Product details</h2>
            <label>
              Name
              <input required name="name" defaultValue={p?.name} placeholder="Boxy cotton tee" />
            </label>
            <label>
              Category
              <select name="category" defaultValue={p?.category}>
                {categories.slice(1).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="price-pair">
              <label>
                Price
                <input
                  required
                  type="number"
                  min=".01"
                  step=".01"
                  name="price"
                  defaultValue={p?.price}
                />
              </label>
              <label>
                Original price
                <input type="number" min="0" step=".01" name="oldPrice" defaultValue={p?.oldPrice} />
              </label>
            </div>
            <label>
              Description
              <textarea
                name="description"
                rows="5"
                defaultValue={p?.description}
                placeholder="Fit, fabric and care instructions"
              />
            </label>
            <div className="price-pair">
              <label>
                <input type="checkbox" name="isNewArrival" defaultChecked={p?.isNewArrival} /> New
                arrival
              </label>
              <label>
                <input type="checkbox" name="isOnSale" defaultChecked={p?.isOnSale} /> On sale
              </label>
            </div>
          </section>
          <section className="panel preferences">
            <h2>Colours & stock</h2>
            <div className="between">
              <input
                aria-label="Choose colour"
                type="color"
                value={color}
                onChange={(e) => choose(e.target.value)}
              />
              <button type="button" className="text-btn" disabled={colors.includes(color)} onClick={add}>
                <FiPlus /> Add colour
              </button>
            </div>
            {colors.map((c) => (
              <div key={c} className="variant">
                <div className="between">
                  <span>
                    <i style={{ background: c }} />
                    {c}
                  </span>
                  <button
                    type="button"
                    className="icon"
                    aria-label={"Remove " + c}
                    onClick={() => remove(c)}
                  >
                    <FiX />
                  </button>
                </div>
                <div>
                  {["S", "M", "L", "XL"].map((s) => (
                    <label key={s}>
                      {s}
                      <input
                        type="number"
                        min="0"
                        aria-label={c + " " + s}
                        value={stock[c]?.[s] ?? 0}
                        onChange={(e) =>
                          inventory({
                            ...stock,
                            [c]: { ...stock[c], [s]: e.target.value === "" ? "" : +e.target.value },
                          })
                        }
                        onBlur={() => {
                          if (stock[c]?.[s] === "")
                            inventory({ ...stock, [c]: { ...stock[c], [s]: 0 } });
                        }}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </div>
        <div>
          <section className="panel">
            <h2>Product imagery</h2>
            <label className="upload">
              <FiUpload />
              Upload photos<small>JPG, PNG or WebP · 4:5 recommended</small>
              <input
                type="file"
                aria-label="Upload photos"
                multiple
                accept="image/png,image/jpeg,image/webp"
                disabled={pending}
                onChange={upload}
              />
            </label>
            <div className="media-grid">
              {images.map((i, j) => (
                <div key={j}>
                  <img src={i.url} alt={"Photo " + (j + 1)} />
                  <button
                    className="icon"
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => setImages(images.filter((_, n) => j !== n))}
                  >
                    <FiX />
                  </button>
                  <select
                    aria-label="Photo colour"
                    value={i.color || ""}
                    onChange={(e) => change(j, { color: e.target.value || null })}
                  >
                    <option value="">All colours</option>
                    {colors.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <div className="between">
                    <button
                      type="button"
                      disabled={!j}
                      onClick={() => setImages([i, ...images.filter((_, n) => n !== j)])}
                    >
                      {j ? "Set cover" : "Cover"}
                    </button>
                    <button type="button" onClick={() => crop(j)}>
                      Crop
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p role="alert">{error}</p>
            <button type="submit" className="action wide" disabled={pending}>
              {pending ? "Working…" : p ? "Save changes" : "Publish product"}
            </button>
          </section>
        </div>
      </form>
      {editing !== null && (
        <Crop
          src={images[editing].url}
          close={() => crop(null)}
          save={(url) => {
            change(editing, { url });
            crop(null);
          }}
        />
      )}
    </>
  );
}

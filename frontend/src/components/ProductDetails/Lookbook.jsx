import { useRef, useState, useEffect } from "react";
import { FiArrowLeft, FiArrowRight, FiMaximize2, FiCamera } from "react-icons/fi";
import { Sheet } from "../Shared";

function Viewer({ photos, title, initial, close }) {
  const [at, go] = useState(initial);
  const step = (by) => go((i) => (i + by + photos.length) % photos.length);
  useEffect(() => {
    function keys(e) {
      if (e.key === "ArrowRight") go((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") go((i) => (i + photos.length - 1) % photos.length);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [photos.length]);
  return (
    <Sheet title={title} close={close}>
      <div className="lightbox">
        <img key={photos[at]} src={photos[at]} alt={title + " · " + (at + 1)} />
        {photos.length > 1 && (
          <div className="between">
            <button className="icon" aria-label="Previous image" onClick={() => step(-1)}>
              <FiArrowLeft />
            </button>
            <span aria-live="polite">
              {at + 1} / {photos.length}
            </span>
            <button className="icon" aria-label="Next image" onClick={() => step(1)}>
              <FiArrowRight />
            </button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

export default function Lookbook({ product, photos, originals, styled }) {
  const rail = useRef(null);
  const [zoom, open] = useState(null);
  const [page, turn] = useState(0);
  const [perPage, split] = useState(() => (window.matchMedia("(min-width: 1080px)").matches ? 2 : 1));
  useEffect(() => {
    const layout = window.matchMedia("(min-width: 1080px)");
    function resize() {
      split(layout.matches ? 2 : 1);
      turn(0);
      rail.current.scrollLeft = 0;
    }
    layout.addEventListener("change", resize);
    return () => layout.removeEventListener("change", resize);
  }, []);
  const count = Math.ceil(photos.length / perPage);
  function move(by) {
    const target = (page + by + count) % count;
    rail.current.scrollTo({
      left: target * rail.current.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <div className="lookbook">
      <div
        className="filmstrip"
        ref={rail}
        onScroll={(e) => {
          const el = e.currentTarget;
          turn(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {Array.from({ length: count }, (_, i) => (
          <div className="spread" key={i}>
            {photos.slice(i * perPage, (i + 1) * perPage).map((url, j) => (
              <button
                className="magnify"
                key={url}
                aria-label={"Enlarge image " + (i * perPage + j + 1)}
                onClick={() => open({ photos, initial: i * perPage + j })}
              >
                <img
                  fetchPriority={i === 0 ? "high" : "auto"}
                  src={url}
                  alt={product.name + " · " + (i * perPage + j + 1)}
                />
                <FiMaximize2 />
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="film-meta">
        {styled ? (
          <button className="originals" onClick={() => open({ photos: originals, initial: 0 })}>
            <FiCamera />
            View original photos
          </button>
        ) : (
          <span>Product gallery</span>
        )}
        {count > 1 && (
          <div className="film-nav">
            <button className="icon" aria-label="Previous look" onClick={() => move(-1)}>
              <FiArrowLeft />
            </button>
            <span aria-live="polite">
              {String(page + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button className="icon" aria-label="Next look" onClick={() => move(1)}>
              <FiArrowRight />
            </button>
          </div>
        )}
      </div>
      {zoom && <Viewer {...zoom} title={product.name} close={() => open(null)} />}
    </div>
  );
}

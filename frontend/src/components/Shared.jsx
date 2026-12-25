import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiX, FiMoon, FiSun, FiArrowUpRight } from "react-icons/fi";
import { useSettings } from "../Context/SettingsContext";
export function Wordmark() {
  const { settings } = useSettings();
  return (
    <Link className="wordmark" to="/">
      <svg viewBox="0 0 36 24" aria-hidden="true">
        <path fill="currentColor" d="M0 24 11 0h6L6 24zm9.5 0 11-24h6l-11 24zm9.5 0 11-24h6L25 24z" />
      </svg>
      {settings.storeName}
    </Link>
  );
}
export function Theme({ dark, change }) {
  return (
    <button className="icon" aria-label={dark ? "Use light theme" : "Use dark theme"} onClick={change}>
      {dark ? <FiSun /> : <FiMoon />}
    </button>
  );
}
export function Sheet({ children, close, title }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      className="sheet"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="between sheet-head">
          <h2>{title}</h2>
          <button className="icon" onClick={close} aria-label="Close">
            <FiX />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
export function Empty({ title, body, children }) {
  return (
    <div className="zero">
      <h2>{title}</h2>
      <p>{body}</p>
      {children || (
        <Link to="/shop" className="action">
          Shop all <FiArrowUpRight />
        </Link>
      )}
    </div>
  );
}

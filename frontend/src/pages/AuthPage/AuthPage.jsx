import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../../Context/AuthContext";
import { Wordmark } from "../../components/Shared";
export default function AuthPage({ admin = false }) {
  const { user, login, register, loading } = useAuth();
  const [join, toggle] = useState(false),
    [visible, show] = useState(false),
    [error, warn] = useState(""),
    [pending, busy] = useState(false);
  if (user && (!admin || user.role === "admin"))
    return <Navigate to={admin ? "/admin" : "/profile"} replace />;
  async function submit(e) {
    e.preventDefault();
    if (pending) return;
    const { name, email, password } = Object.fromEntries(new FormData(e.currentTarget));
    busy(true);
    warn("");
    const res = await (join
      ? register(name.trim(), email.trim(), password)
      : login(email.trim(), password));
    if (!res?.success) warn(res?.message || "Please try again.");
    else if (admin && res.user?.role !== "admin") warn("This account does not have store access.");
    busy(false);
  }
  return (
    <main className={"auth " + (admin ? "staff" : "")}>
      <div className="auth-art">
        <img src={admin ? "/atelier/field-3.webp" : "/atelier/field-0.webp"} alt="" />
        {admin && <Wordmark />}
      </div>
      <form className="auth-form" onSubmit={submit}>
        <div className="eyebrow">{admin ? "Store administration" : "My account"}</div>
        <h1>
          {join ? "Create account" : "Sign in"}
          <span>.</span>
        </h1>
        {join && (
          <label>
            Full name
            <input name="name" required autoComplete="name" />
          </label>
        )}
        <label>
          Email address
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type={visible ? "text" : "password"}
            required
            autoComplete={join ? "new-password" : "current-password"}
          />
          <button
            type="button"
            className="icon"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => show(!visible)}
          >
            {visible ? <FiEyeOff /> : <FiEye />}
          </button>
        </label>
        <p role="alert">{error}</p>
        <button className="action wide" disabled={pending || loading}>
          {pending ? "Please wait…" : join ? "Register" : "Sign in"}
          <FiArrowRight />
        </button>
        {admin ? (
          <Link to="/" className="under">
            Back to store
          </Link>
        ) : (
          <button
            type="button"
            className="under"
            onClick={() => {
              toggle(!join);
              warn("");
            }}
          >
            {join ? "Already registered? Sign in" : "Create an account"}
          </button>
        )}
      </form>
    </main>
  );
}

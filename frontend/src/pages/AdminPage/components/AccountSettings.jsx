import { useState } from "react";
import { FiCheckCircle, FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../../../Context/AuthContext";

function PasswordField({ name, label, required = false }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="account-password">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={name === "currentPassword" ? "current-password" : "new-password"}
        required={required}
      />
      <button
        className="icon"
        type="button"
        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <FiEyeOff /> : <FiEye />}
      </button>
    </div>
  );
}

export default function AccountSettings() {
  const { user, updateAdminAccount } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);

  function clearFeedback() {
    setError("");
    setNotice("");
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    clearFeedback();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.name = values.name.trim();
    values.email = values.email.trim().toLowerCase();
    const { name, email, currentPassword, newPassword, confirmPassword } = values;
    if (!name) return setError("Enter your name.");
    if (newPassword !== confirmPassword) return setError("The new passwords do not match.");
    if (newPassword && Array.from(newPassword).length < 15)
      return setError("Use at least 15 characters for your new password.");
    if (newPassword === currentPassword) return setError("Choose a different password.");
    const credentialsChanged = email !== user.email || Boolean(newPassword);
    if (!credentialsChanged && name === user.name) return setError("Make a change before saving.");

    setBusy(true);
    const result = await updateAdminAccount(values);
    setBusy(false);
    if (!result.success) return setError(result.message);

    // Reset every password field, including its visibility, after saving.
    setRevision((n) => n + 1);
    setNotice(credentialsChanged ? "Account saved. Other sessions signed out." : "Name saved.");
  }

  return (
    <form className="panel preferences account-settings" onSubmit={save} onInput={clearFeedback}>
      <h2>Account &amp; Security</h2>
      <fieldset disabled={busy} key={revision}>
        <div className="account-fields">
          <label>
            Admin name
            <input name="name" defaultValue={user.name} autoComplete="name" maxLength={100} required />
          </label>
          <label>
            Sign-in email
            <input name="email" type="email" defaultValue={user.email} autoComplete="username" maxLength={254} required />
          </label>
        </div>
        <div className="account-change">
          <h3>Change password <span>Optional</span></h3>
          <small>Use at least 15 characters. Leave both fields blank to keep your password.</small>
          <div className="account-fields">
            <PasswordField name="newPassword" label="New password" />
            <PasswordField name="confirmPassword" label="Confirm new password" />
          </div>
        </div>
        <div className="account-confirm">
          <PasswordField name="currentPassword" label="Current password" required />
          <small>Required to save. Changing your email or password signs you out on other devices.</small>
        </div>
      </fieldset>
      <p role="alert">{error}</p>
      <div className="account-save">
        <button className="action" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </button>
        <span role="status">{notice && <><FiCheckCircle />{notice}</>}</span>
      </div>
    </form>
  );
}

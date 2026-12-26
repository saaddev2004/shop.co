import { useState } from "react";
import { FiShield, FiShoppingBag } from "react-icons/fi";
import { useSettings } from "../../../Context/SettingsContext";
import AccountSettings from "./AccountSettings";
export default function SettingsTab({ setSuccess, setSuccessMsg }) {
  const { settings, updateSettings } = useSettings();
  const [account, showAccount] = useState(false);
  const [error, warn] = useState(""),
    [pending, busy] = useState(false);
  async function save(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!data.storeName.trim() || !data.currency.trim()) return warn("Enter a name and currency.");
    busy(true);
    warn("");
    const result = await updateSettings({
      ...data,
      deliveryFee: +data.deliveryFee,
      discountPercent: +data.discountPercent,
    });
    busy(false);
    if (!result.success) return warn("Changes could not be saved.");
    setSuccessMsg("Preferences saved");
    setSuccess(true);
    setTimeout(() => setSuccess(false), 1800);
  }
  return (
    <>
      <div className="studio-title settings-title">
        <h1>Settings</h1>
        <div className="settings-switch" role="group" aria-label="Settings section">
          <button aria-pressed={!account} onClick={() => showAccount(false)}>
            <FiShoppingBag /> Store
          </button>
          <button aria-pressed={account} onClick={() => showAccount(true)}>
            <FiShield /> Account &amp; Security
          </button>
        </div>
      </div>
      <div className="studio-pair">
        <form hidden={account} className="panel preferences" onSubmit={save} key={JSON.stringify(settings)}>
          <h2>Store preferences</h2>
          {Object.entries({
            storeName: "Store name",
            currency: "Currency label",
            deliveryFee: "Delivery fee",
            discountPercent: "Order discount (%)",
          }).map(([key, label], i) => (
            <label key={key}>
              {label}
              <input
                required
                defaultValue={settings[key]}
                name={key}
                type={i < 2 ? "text" : "number"}
                min="0"
                max={i === 3 ? 100 : undefined}
                maxLength={i === 0 ? 16 : 20}
                step=".01"
              />
            </label>
          ))}
          <p role="alert">{error}</p>
          <button disabled={pending} className="action">
            {pending ? "Saving…" : "Save changes"}
          </button>
        </form>
        {account && <AccountSettings />}
        <div className="panel spotlight">
          <span className="eyebrow">Brand</span>
          <h2>{settings.storeName}</h2>
        </div>
      </div>
    </>
  );
}

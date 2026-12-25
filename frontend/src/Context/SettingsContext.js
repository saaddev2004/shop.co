import { createContext, useState, useContext, useEffect } from "react";
import { useAuth } from "./AuthContext";
import api from "../utils/api";
const SettingsContext = createContext();
const defaults = { storeName: "LOOMFORM", currency: "PKR (Rs.)", deliveryFee: 15, discountPercent: 20 };
function normalize(data) {
  const value = { ...defaults, ...(data.settings || data) };
  if (!value.storeName || /^shop[. ]?co$/i.test(value.storeName.trim()))
    value.storeName = defaults.storeName;
  return value;
}
export function SettingsProvider({ children }) {
  const { isAdminAuthenticated, loading } = useAuth();
  const [settings, setSettings] = useState(defaults);
  useEffect(() => {
    if (loading) return;
    let live = true;
    api
      .get(isAdminAuthenticated ? "/settings" : "/settings/store")
      .then(({ data }) => {
        if (live && data && typeof data === "object") setSettings(normalize(data));
      })
      .catch(() => {
        if (live) setSettings(defaults);
      });
    return () => {
      live = false;
    };
  }, [isAdminAuthenticated, loading]);
  async function updateSettings(payload) {
    try {
      const { data } = await api.put("/settings", payload);
      if (data?.storeName || data?.settings) {
        setSettings(normalize(data));
        return { success: true };
      }
    } catch {}
    return { success: false };
  }
  const money = (n) =>
    settings.currency.split(" ")[0] +
    " " +
    Number(n).toLocaleString("en-PK", { maximumFractionDigits: 2 });
  return (
    <SettingsContext.Provider value={{ settings, updateSettings, money }}>
      {children}
    </SettingsContext.Provider>
  );
}
export const useSettings = () => useContext(SettingsContext);

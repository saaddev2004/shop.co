import { createContext, useState, useContext, useEffect } from "react";
const Saved = createContext();
export function SavedProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try {
      const list = JSON.parse(localStorage.getItem("loomform:saved"));
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("loomform:saved", JSON.stringify(ids));
    } catch {}
  }, [ids]);
  function toggle(id) {
    setIds((s) => (s.includes(id) ? s.filter((i) => i !== id) : [...s, id]));
  }
  return <Saved.Provider value={{ ids, toggle }}>{children}</Saved.Provider>;
}
export const useSaved = () => useContext(Saved);

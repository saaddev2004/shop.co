import { useState, useEffect } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { useProducts } from "../../Context/ProductContext";
import { useAuth } from "../../Context/AuthContext";
import { useOrders } from "../../Context/OrderContext";
import { Sheet } from "../../components/Shared";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import OverviewTab from "./components/OverviewTab";
import ProductsTab from "./components/ProductsTab";
import EditorTab from "./components/EditorTab";
import OrdersTab from "./components/OrdersTab";
import AnalyticsTab from "./components/AnalyticsTab";
import SettingsTab from "./components/SettingsTab";
import "./studio.css";

export default function AdminDashboard() {
  const { products, deleteProduct, failed } = useProducts(),
    { orders, error } = useOrders(),
    { logout } = useAuth();
  const [initial, selectOrders] = useState({ status: "", id: null });
  const [activeTab, switchTab] = useState("overview"),
    [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editing, edit] = useState(null),
    [remove, ask] = useState(null),
    [deleting, busy] = useState(false),
    [failure, warn] = useState("");
  const [isDarkMode, dark] = useState(() => localStorage.getItem("theme") === "dark");
  const [success, setSuccess] = useState(false),
    [successMsg, setSuccessMsg] = useState("");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") setIsSidebarOpen(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  const resetForm = () => edit(null);
  function showOrders(status = "", id = null) {
    selectOrders({ status, id });
    switchTab("orders");
  }
  function setActiveTab(tab) {
    if (tab === "orders") showOrders();
    else switchTab(tab);
  }
  const tabs = { activeTab, setActiveTab, resetForm, isSidebarOpen, setIsSidebarOpen };
  const messages = { setSuccess, setSuccessMsg };
  function notify(message) {
    setSuccessMsg(message);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  }
  async function destroy() {
    busy(true);
    const result = await deleteProduct(remove);
    busy(false);
    if (result.success) {
      ask(null);
      notify("Product removed");
    } else warn("Could not remove this product.");
  }
  return (
    <div
      className="studio"
      style={{ "--landscape": "url(/atelier/highland.webp)", "--art": "url(/atelier/field-0.webp)" }}
    >
      {isSidebarOpen && (
        <button className="scrim" aria-label="Dismiss menu" onClick={() => setIsSidebarOpen(false)} />
      )}
      <AdminSidebar {...tabs} logout={logout} orders={orders} />
      <main>
        <AdminHeader
          {...tabs}
          editingProductId={editing?.id}
          isDarkMode={isDarkMode}
          toggleTheme={() => dark(!isDarkMode)}
        />
        <div className="workspace" key={activeTab}>
          {(failed || error) && (
            <p role="alert">Some store data could not load. Refresh before relying on these totals.</p>
          )}
          {activeTab === "overview" && <OverviewTab {...tabs} showOrders={showOrders} />}
          {activeTab === "products" && (
            <ProductsTab
              {...tabs}
              startEditing={(p) => {
                edit(p);
                setActiveTab("editor");
              }}
              setDeleteConfirmId={(id) => {
                warn("");
                ask(id);
              }}
            />
          )}
          {activeTab === "editor" && (
            <EditorTab
              key={editing?.id || "new"}
              product={editing}
              exit={() => {
                resetForm();
                setActiveTab("products");
              }}
              notify={notify}
            />
          )}
          {activeTab === "orders" && <OrdersTab {...messages} initial={initial} />}
          {activeTab === "analytics" && <AnalyticsTab />}
          {activeTab === "settings" && <SettingsTab {...messages} />}
        </div>
      </main>
      {remove && (
        <Sheet title="Delete product?" close={() => ask(null)}>
          <p>
            Removing {products.find((p) => p.id === remove)?.name} from the catalog cannot be undone.
          </p>
          <p role="alert">{failure}</p>
          <button className="action wide" disabled={deleting} onClick={destroy}>
            Delete product
          </button>
          <button className="under" onClick={() => ask(null)}>
            Keep product
          </button>
        </Sheet>
      )}
      {success && (
        <div className="toast" role="status">
          <FiCheckCircle />
          {successMsg}
        </div>
      )}
    </div>
  );
}

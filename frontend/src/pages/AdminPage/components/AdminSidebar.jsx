import {
  FiGrid,
  FiBox,
  FiPlus,
  FiShoppingBag,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiArrowUpRight,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { useAuth } from "../../../Context/AuthContext";
import { Wordmark } from "../../../components/Shared";
export const tabs = {
  overview: ["Overview", FiGrid],
  products: ["Inventory", FiBox],
  orders: ["Orders", FiShoppingBag],
  analytics: ["Analytics", FiBarChart2],
  editor: ["Add product", FiPlus],
  settings: ["Settings", FiSettings],
};
export default function AdminSidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  activeTab,
  setActiveTab,
  resetForm,
  logout,
  orders,
}) {
  const { user } = useAuth();
  const pending = orders.filter((o) => o.status === "Pending").length;
  return (
    <aside className={"rail " + (isSidebarOpen ? "opened" : "")}>
      <div className="between">
        <Wordmark />
        <button
          className="icon collapse-nav"
          aria-label="Close menu"
          onClick={() => setIsSidebarOpen(false)}
        >
          <FiX />
        </button>
      </div>
      <nav aria-label="Store management">
        {Object.entries(tabs).map(([key, [name, Icon]]) => (
          <div key={key}>
            {key === "overview" && <p className="eyebrow">Workspace</p>}
            {key === "editor" && <p className="eyebrow">Manage</p>}
            <button
              aria-label={name}
              aria-current={activeTab === key ? "page" : undefined}
              onClick={() => {
                resetForm();
                setActiveTab(key);
                setIsSidebarOpen(false);
              }}
            >
              <Icon />
              {name}
              {key === "orders" && pending > 0 && <b>{pending}</b>}
            </button>
          </div>
        ))}
      </nav>
      <Link to="/" className="between store-preview">
        <div>
          <small>Storefront</small>View store
        </div>
        <FiArrowUpRight />
      </Link>
      <div className="operator">
        <span>{user.name?.[0]}</span>
        <div>
          {user.name}
          <small>Administrator</small>
        </div>
        <button onClick={logout} className="icon" aria-label="Sign out">
          <FiLogOut />
        </button>
      </div>
    </aside>
  );
}

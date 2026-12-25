import { FiMenu, FiChevronRight, FiCalendar } from "react-icons/fi";
import { Theme } from "../../../components/Shared";
import { tabs } from "./AdminSidebar";
export default function AdminHeader({
  activeTab,
  editingProductId,
  setIsSidebarOpen,
  isDarkMode,
  toggleTheme,
}) {
  return (
    <header className="bar between">
      <div>
        <button
          className="icon collapse-nav"
          aria-label="Open menu"
          onClick={() => setIsSidebarOpen(true)}
        >
          <FiMenu />
        </button>
        <span>Studio</span>
        <FiChevronRight />
        {activeTab === "editor" && editingProductId ? "Edit product" : tabs[activeTab][0]}
      </div>
      <div>
        <time>
          <FiCalendar />
          {new Date().toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </time>
        <Theme dark={isDarkMode} change={toggleTheme} />
      </div>
    </header>
  );
}

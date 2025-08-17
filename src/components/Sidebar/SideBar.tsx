import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  User,
  Settings,
  LogOut,
  Calendar,
  Users,
  DollarSign,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { LanguageSwitcher } from "../LanguageSwitcher";

export default function Sidebar({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { name: t("nav.home"), icon: <Home size={20} />, path: "/home" },
    {
      name: t("nav.calendar"),
      icon: <Calendar size={20} />,
      path: "/calendar",
    },
    { name: t("nav.customers"), icon: <Users size={20} />, path: "/customers" },
    {
      name: t("nav.finance"),
      icon: <DollarSign size={20} />,
      path: "/finance",
    },
    { name: t("nav.profile"), icon: <User size={20} />, path: "/profile" },
    {
      name: t("nav.settings"),
      icon: <Settings size={20} />,
      path: "/settings",
    },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const handleLogout = () => {
    // Add logout logic here
    console.log("Logout clicked");
  };

  return (
    <div className="flex w-full">
      {/* Sidebar - Only visible on desktop */}
      <div
        className={`hidden lg:flex fixed left-0 top-0 h-screen bg-gray-900 text-white flex-col transition-all duration-300 ease-in-out z-40 shadow-2xl ${
          collapsed ? "w-20" : "w-72"
        }`}
      >
        {/* Top Section with Studio Logo/Name */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800 h-16 bg-gray-800">
          {!collapsed && (
            <h1 className="transition-all duration-300 text-xl font-bold whitespace-nowrap text-white">
              Studio Self
            </h1>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {/* Nav Links with better mobile spacing */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavigation(item.path)}
              className={`flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-all duration-200 h-12 w-full text-left group ${
                location.pathname === item.path
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-gray-300 hover:text-white"
              }`}
              aria-label={`Navigate to ${item.name}`}
            >
              <div
                className={`w-5 flex justify-center transition-colors duration-200 ${
                  location.pathname === item.path
                    ? "text-white"
                    : "text-gray-400 group-hover:text-white"
                }`}
              >
                {item.icon}
              </div>
              {!collapsed && (
                <span className="transition-all duration-300 font-medium">
                  {item.name}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom Section - Language Switcher and Logout */}
        <div className="border-t border-gray-800 bg-gray-800">
          {/* Language Switcher */}
          <div className="p-4 border-b border-gray-700">
            <div
              className={`flex ${
                collapsed ? "justify-center" : "justify-between items-center"
              }`}
            >
              {!collapsed && (
                <span className="text-sm text-gray-400">
                  {t("common.language")}
                </span>
              )}
              <LanguageSwitcher collapsed={collapsed} />
            </div>
          </div>

          {/* Logout Button */}
          <div className="p-4">
            <button
              onClick={handleLogout}
              className={`flex items-center gap-3 p-3 rounded-lg hover:bg-red-600 transition-all duration-200 h-12 w-full text-left group ${
                collapsed ? "justify-center" : ""
              }`}
              aria-label="Logout"
            >
              <div className="w-5 flex justify-center text-red-400 group-hover:text-white transition-colors duration-200">
                <LogOut size={20} />
              </div>
              {!collapsed && (
                <span className="transition-all duration-300 font-medium text-red-400 group-hover:text-white">
                  {t("nav.logout")}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area - No left margin on mobile */}
      <div
        className={`transition-all duration-300 w-full ${
          collapsed ? "lg:ml-20" : "lg:ml-72"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

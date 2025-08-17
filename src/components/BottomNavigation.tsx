import { useNavigate, useLocation } from "react-router-dom";
import { Home, Calendar, Users, DollarSign, User } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

export default function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    {
      name: t("nav.calendar"),
      icon: <Calendar size={20} />,
      path: "/calendar",
    },
    { name: t("nav.customers"), icon: <Users size={20} />, path: "/customers" },
    { name: t("nav.home"), icon: <Home size={20} />, path: "/home" },
    {
      name: t("nav.finance"),
      icon: <DollarSign size={20} />,
      path: "/finance",
    },
    { name: t("nav.profile"), icon: <User size={20} />, path: "/profile" },
    // {
    //   name: t("nav.settings"),
    //   icon: <Settings size={20} />,
    //   path: "/settings",
    // },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg bottom-nav">
      {/* Safe area support for devices with home indicators */}
      <div className="pb-safe-area">
        <div className="flex items-center justify-around px-2 py-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className={`bottom-nav-item flex flex-col items-center justify-center w-full py-2 px-1 transition-all duration-200 relative ${
                  isActive
                    ? "text-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                aria-label={`Navigate to ${item.name}`}
              >
                <div
                  className={`mb-1 transition-all duration-200 ${
                    isActive ? "scale-110" : "scale-100"
                  }`}
                >
                  {item.icon}
                </div>
                <span
                  className={`text-xs font-medium transition-all duration-200 ${
                    isActive ? "text-blue-600" : "text-gray-500"
                  }`}
                >
                  {item.name}
                </span>
                {/* Active indicator bar */}
                {isActive && (
                  <div className="bottom-nav-active-indicator w-8 h-1 bg-blue-600 rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

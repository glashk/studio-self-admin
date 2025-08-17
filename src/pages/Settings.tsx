import { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface Settings {
  studioName: string;
  currency: string;
  timezone: string;
  language: string;
  notifications: {
    newBookings: boolean;
    payments: boolean;
    reminders: boolean;
    email: boolean;
  };
}

export default function Settings() {
  const { t, language, setLanguage } = useLanguage();

  // Initialize settings from localStorage or use defaults
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const savedSettings = localStorage.getItem("studio-settings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        console.log("Loaded saved settings:", parsed);
        return parsed;
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }

    const defaults = {
      studioName: "Studio Self",
      currency: "USD",
      timezone: "UTC+4",
      language: "en",
      notifications: {
        newBookings: true,
        payments: true,
        reminders: true,
        email: true,
      },
    };
    console.log("Using default settings:", defaults);
    return defaults;
  });

  // Save settings to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("studio-settings", JSON.stringify(settings));
      console.log("Settings saved to localStorage:", settings);

      // Dispatch custom event for real-time updates across pages
      window.dispatchEvent(
        new CustomEvent("settings-updated", {
          detail: settings,
        })
      );
    } catch (error) {
      console.error("Error saving settings:", error);
    }
  }, [settings]);

  // Update language in context when settings change (but avoid circular updates)
  useEffect(() => {
    if (settings.language !== language) {
      console.log("Updating language from", language, "to", settings.language);
      setLanguage(settings.language as "en" | "ka");
    }
  }, [settings.language]); // Remove language and setLanguage from dependencies to avoid circular updates

  const handleSettingChange = (
    key: keyof Settings,
    value: string | boolean
  ) => {
    console.log("Setting change:", key, "=", value);
    setSettings((prev) => {
      const newSettings = {
        ...prev,
        [key]: value,
      };
      console.log("New settings state:", newSettings);
      return newSettings;
    });

    // Immediately update language context if language was changed
    if (key === "language") {
      console.log("Immediately updating language to:", value);
      setLanguage(value as "en" | "ka");
    }
  };

  const handleNotificationChange = (
    key: keyof Settings["notifications"],
    value: boolean
  ) => {
    console.log("Notification change:", key, "=", value);
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  const handleSave = () => {
    // Force a save to localStorage
    try {
      localStorage.setItem("studio-settings", JSON.stringify(settings));
      console.log("Settings manually saved:", settings);
      alert("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Error saving settings!");
    }
  };

  const handleReset = () => {
    const defaults = {
      studioName: "Studio Self",
      currency: "USD",
      timezone: "UTC+4",
      language: "en",
      notifications: {
        newBookings: true,
        payments: true,
        reminders: true,
        email: true,
      },
    };
    setSettings(defaults);
    console.log("Settings reset to defaults");
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {t("settings.title")}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* General Settings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {t("settings.general")}
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("settings.studioName")}
              </label>
              <input
                type="text"
                value={settings.studioName}
                onChange={(e) =>
                  handleSettingChange("studioName", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("settings.currency")}
              </label>
              <select
                value={settings.currency}
                onChange={(e) =>
                  handleSettingChange("currency", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="GEL">GEL (₾)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("settings.timezone")}
              </label>
              <select
                value={settings.timezone}
                onChange={(e) =>
                  handleSettingChange("timezone", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="UTC-5">Eastern Time (UTC-5)</option>
                <option value="UTC-8">Pacific Time (UTC-8)</option>
                <option value="UTC+0">UTC</option>
                <option value="UTC+4">Georgia Time (UTC+4)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("common.language")}
              </label>
              <select
                value={settings.language}
                onChange={(e) =>
                  handleSettingChange("language", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English</option>
                <option value="ka">ქართული (Georgian)</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                {t("profile.saveChanges")}
              </button>
              <button
                onClick={handleReset}
                className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
              >
                {t("settings.resetDefaults")}
              </button>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {t("settings.notifications")}
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-700">
                  {t("settings.newBookingNotifications")}
                </h3>
                <p className="text-sm text-gray-500">
                  {t("settings.newBookingNotificationsDesc")}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications.newBookings}
                  onChange={(e) =>
                    handleNotificationChange("newBookings", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-700">
                  {t("settings.paymentNotifications")}
                </h3>
                <p className="text-sm text-gray-500">
                  {t("settings.paymentNotificationsDesc")}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications.payments}
                  onChange={(e) =>
                    handleNotificationChange("payments", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-700">
                  {t("settings.reminderNotifications")}
                </h3>
                <p className="text-sm text-gray-500">
                  {t("settings.reminderNotificationsDesc")}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications.reminders}
                  onChange={(e) =>
                    handleNotificationChange("reminders", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-700">
                  {t("settings.emailNotifications")}
                </h3>
                <p className="text-sm text-gray-500">
                  {t("settings.emailNotificationsDesc")}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications.email}
                  onChange={(e) =>
                    handleNotificationChange("email", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <button
              onClick={handleSave}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              {t("profile.saveChanges")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

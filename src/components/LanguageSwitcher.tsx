import React from "react";
import { useLanguage } from "../contexts/LanguageContext";

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const handleLanguageChange = (newLanguage: "en" | "ka") => {
    console.log(
      "LanguageSwitcher: Changing language from",
      language,
      "to",
      newLanguage
    );
    setLanguage(newLanguage);

    // Also update the language in studio-settings if it exists
    try {
      const savedSettings = localStorage.getItem("studio-settings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        parsed.language = newLanguage;
        localStorage.setItem("studio-settings", JSON.stringify(parsed));
        console.log(
          "LanguageSwitcher: Updated studio-settings with new language"
        );

        // Dispatch custom event for real-time updates
        window.dispatchEvent(
          new CustomEvent("settings-updated", {
            detail: parsed,
          })
        );
        console.log("LanguageSwitcher: Dispatched settings-updated event");
      } else {
        console.log(
          "LanguageSwitcher: No studio-settings found in localStorage"
        );
      }
    } catch (error) {
      console.error("LanguageSwitcher: Error updating settings:", error);
    }
  };

  return (
    <div className="flex items-center space-x-1">
      <button
        onClick={() => handleLanguageChange("en")}
        className={`px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
          language === "en"
            ? "bg-blue-600 text-white shadow-md"
            : "bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white"
        }`}
        title="English"
      >
        EN
      </button>
      <button
        onClick={() => handleLanguageChange("ka")}
        className={`px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
          language === "ka"
            ? "bg-blue-600 text-white shadow-md"
            : "bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white"
        }`}
        title="ქართული"
      >
        KA
      </button>
    </div>
  );
};

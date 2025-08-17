import React, { useState, useEffect, useRef } from "react";
import type { Booking } from "../firebase/services";
import { useLanguage } from "../contexts/LanguageContext";

interface DailyBookingsChartProps {
  bookings: Booking[];
}

type ChartPeriod = "7days" | "30days" | "1year";

const DailyBookingsChart: React.FC<DailyBookingsChartProps> = ({
  bookings,
}) => {
  const { t } = useLanguage();
  const [expandedPeriod, setExpandedPeriod] = useState<ChartPeriod>("7days");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Process data based on selected period
  const getChartData = (period: ChartPeriod) => {
    const data = [];
    const today = new Date();
    let daysToShow: number;

    switch (period) {
      case "7days":
        daysToShow = 7;
        break;
      case "30days":
        daysToShow = 30;
        break;
      case "1year":
        daysToShow = 365;
        break;
      default:
        daysToShow = 7;
    }

    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split("T")[0];

      const bookingsCount = bookings.filter((booking) => {
        const createdDate = new Date(booking.createdAt)
          .toISOString()
          .split("T")[0];
        return createdDate === dateString;
      }).length;

      data.push({
        date: date.toISOString().split("T")[0],
        count: bookingsCount,
      });
    }

    return data;
  };

  const chartData = getChartData(expandedPeriod);

  // Auto-scroll to today's data when period changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      // Scroll to the rightmost position (today's data)
      scrollContainerRef.current.scrollLeft =
        scrollContainerRef.current.scrollWidth;
    }
  }, [expandedPeriod, chartData]);

  const maxCount = Math.max(...chartData.map((d) => d.count), 1);

  // Function to translate date for display
  const translateDate = (dateString: string) => {
    const date = new Date(dateString);

    if (expandedPeriod === "7days") {
      const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
      const day = date.getDate();

      // Map English weekday abbreviations to translation keys
      const weekdayMap: { [key: string]: string } = {
        Mon: "common.mon",
        Tue: "common.tue",
        Wed: "common.wed",
        Thu: "common.thu",
        Fri: "common.fri",
        Sat: "common.sat",
        Sun: "common.sun",
      };

      const translationKey = weekdayMap[weekday];
      if (translationKey) {
        return `${t(translationKey as any)} ${day}`;
      }

      return `${weekday} ${day}`;
    } else if (expandedPeriod === "30days") {
      const month = date.toLocaleDateString("en-US", { month: "short" });
      const day = date.getDate();
      const monthKey = month.toLowerCase();

      const monthTranslations: { [key: string]: string } = {
        jan: "common.jan",
        feb: "common.feb",
        mar: "common.mar",
        apr: "common.apr",
        may: "common.may",
        jun: "common.jun",
        jul: "common.jul",
        aug: "common.aug",
        sep: "common.sep",
        oct: "common.oct",
        nov: "common.nov",
        dec: "common.dec",
      };

      try {
        const translationKey = monthTranslations[monthKey];
        if (translationKey) {
          const translatedMonth = t(translationKey as any);
          return `${translatedMonth} ${day}`;
        }
      } catch {
        console.warn("Translation not found for month:", monthKey);
      }

      return `${month} ${day}`;
    } else {
      // For 1 year, show month and day
      const month = date.toLocaleDateString("en-US", { month: "short" });
      const day = date.getDate();
      const monthKey = month.toLowerCase();

      const monthTranslations: { [key: string]: string } = {
        jan: "common.jan",
        feb: "common.feb",
        mar: "common.mar",
        apr: "common.apr",
        may: "common.may",
        jun: "common.jun",
        jul: "common.jul",
        aug: "common.aug",
        sep: "common.sep",
        oct: "common.oct",
        nov: "common.nov",
        dec: "common.dec",
      };

      try {
        const translationKey = monthTranslations[monthKey];
        if (translationKey) {
          const translatedMonth = t(translationKey as any);
          return `${translatedMonth} ${day}`;
        }
      } catch {
        console.warn("Translation not found for month:", monthKey);
      }

      return `${month} ${day}`;
    }
  };

  const getPeriodLabel = (period: ChartPeriod) => {
    switch (period) {
      case "7days":
        return t("home.last7Days");
      case "30days":
        return t("home.last30Days");
      case "1year":
        return t("home.lastYear");
      default:
        return t("home.last7Days");
    }
  };

  const handlePeriodChange = (period: ChartPeriod) => {
    setExpandedPeriod(period);
  };

  // Calculate bar width and spacing based on period and screen size
  const getBarStyles = () => {
    if (expandedPeriod === "7days") {
      return {
        barWidth: "w-8 sm:w-10 lg:w-12",
        spacing: "space-x-4 sm:space-x-8 lg:space-x-10",
        containerWidth: "min-w-full",
        chartHeight: "",
        barHeight: 150, // Smaller height for 7 days
      };
    } else if (expandedPeriod === "30days") {
      return {
        barWidth: "w-4 sm:w-5 lg:w-6",
        spacing: "space-x-0.5 sm:space-x-1",
        containerWidth: "min-w-full",
        chartHeight: "",
        barHeight: 150, // Medium height for 30 days
      };
    } else {
      // 1 year - make bars very thin and compact
      return {
        barWidth: "w-2 sm:w-3 lg:w-4",
        spacing: "space-x-4 ",
        containerWidth: "min-w-full",
        chartHeight: "",
        barHeight: 130, // Compact height for 1 year
      };
    }
  };

  const barStyles = getBarStyles();

  return (
    <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 lg:p-6 w-full overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 lg:gap-6 mb-3 sm:mb-4 lg:mb-6 w-full">
        <h3 className="text-base sm:text-lg font-semibold text-gray-800">
          {t("home.dailyBookingsChart")}
        </h3>
        <div className="flex flex-wrap gap-1 sm:gap-2">
          <button
            onClick={() => handlePeriodChange("7days")}
            className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm rounded-md transition-colors whitespace-nowrap ${
              expandedPeriod === "7days"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {t("home.last7Days")}
          </button>
          <button
            onClick={() => handlePeriodChange("30days")}
            className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm rounded-md transition-colors whitespace-nowrap ${
              expandedPeriod === "30days"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {t("home.last30Days")}
          </button>
          <button
            onClick={() => handlePeriodChange("1year")}
            className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm rounded-md transition-colors whitespace-nowrap ${
              expandedPeriod === "1year"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {t("home.lastYear")}
          </button>
        </div>
      </div>

      <div className="relative">
        {/* Chart bars with count labels - no vertical scrolling */}
        <div
          className={`${barStyles.chartHeight} overflow-x-auto overflow-y-hidden w-full scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100`}
          ref={scrollContainerRef}
        >
          <div
            className={`flex items-end justify-start ${barStyles.spacing} ${barStyles.containerWidth}`}
            style={{
              minWidth: expandedPeriod === "1year" ? "max-content" : "100%",
            }}
          >
            {chartData.map((day, index) => (
              <div
                key={index}
                className={`flex flex-col items-center ${barStyles.barWidth} flex-shrink-0`}
              >
                <div className="text-xs text-gray-500 mb-1 text-center">
                  {day.count}
                </div>
                <div
                  className={`${barStyles.barWidth} bg-blue-500 mb-2 rounded-t transition-all duration-300 hover:bg-blue-600`}
                  style={{
                    height: `${(day.count / maxCount) * barStyles.barHeight}px`,
                    minHeight: day.count > 0 ? "2px" : "0px",
                  }}
                  title={`${translateDate(day.date)}: ${day.count} ${t(
                    "common.bookings"
                  )}`}
                />
                <div className="text-xs text-gray-400 mt-5 sm:mt-5 lg:mt-2 transform -rotate-45 origin-left whitespace-nowrap text-center max-w-full">
                  {translateDate(day.date)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-gray-600">
        {t("home.chartDescription")} - {getPeriodLabel(expandedPeriod)}
      </div>
    </div>
  );
};

export default DailyBookingsChart;

import { useState, useEffect } from "react";
import {
  bookingService,
  customerService,
  transactionService,
} from "../firebase/services";
import type { Booking, Customer, Transaction } from "../firebase/services";
import { useLanguage } from "../contexts/LanguageContext";
import DailyBookingsChart from "../components/DailyBookingsChart";

export default function Home() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("USD");
  const { t } = useLanguage();

  // Get currency setting from localStorage
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem("studio-settings");
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        if (settings.currency) {
          setCurrency(settings.currency);
        }
      }
    } catch (error) {
      console.error("Error loading currency setting:", error);
    }
  }, []);

  // Listen for real-time settings updates
  useEffect(() => {
    const handleSettingsUpdate = (event: CustomEvent) => {
      if (event.detail && event.detail.currency) {
        setCurrency(event.detail.currency);
        console.log("Currency updated to:", event.detail.currency);
      }
    };

    window.addEventListener(
      "settings-updated",
      handleSettingsUpdate as EventListener
    );

    return () => {
      window.removeEventListener(
        "settings-updated",
        handleSettingsUpdate as EventListener
      );
    };
  }, []);

  // Function to get currency symbol
  const getCurrencySymbol = (currencyCode: string) => {
    switch (currencyCode) {
      case "USD":
        return "$";
      case "EUR":
        return "€";
      case "GBP":
        return "£";
      case "GEL":
        return "₾";
      default:
        return "$";
    }
  };

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribeBookings = bookingService.subscribe(setBookings);
    const unsubscribeCustomers = customerService.subscribe(setCustomers);
    const unsubscribeTransactions =
      transactionService.subscribe(setTransactions);

    // Set loading to false after initial data load
    const timer = setTimeout(() => setLoading(false), 1000);

    return () => {
      unsubscribeBookings();
      unsubscribeCustomers();
      unsubscribeTransactions();
      clearTimeout(timer);
    };
  }, []);

  // Calculate real-time statistics
  const todayBookings = bookings.filter((booking) => {
    const today = new Date().toISOString().split("T")[0];
    return booking.date === today;
  }).length;

  const totalCustomers = customers.length;

  const monthlyRevenue = transactions
    .filter(
      (t) =>
        t.type === "income" &&
        new Date(t.date).getMonth() === new Date().getMonth()
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const completedSessions = bookings.filter(
    (booking) => new Date(booking.date) < new Date()
  ).length;

  // Get recent bookings for display
  const recentBookings = bookings
    .filter((booking) => new Date(booking.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">{t("common.loading")}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">
        {t("home.welcome")}
      </h1>
      <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8">
        {t("home.subtitle")}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div className="ml-3 sm:ml-4">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">
                {t("home.todayBookings")}
              </h3>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">
                {todayBookings}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <div className="ml-3 sm:ml-4">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">
                {t("home.totalCustomers")}
              </h3>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">
                {totalCustomers}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                />
              </svg>
            </div>
            <div className="ml-3 sm:ml-4">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">
                {t("home.monthlyRevenue")}
              </h3>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">
                {getCurrencySymbol(currency)}
                {monthlyRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg
                className="w-6 h-6 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-3 sm:ml-4">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">
                {t("home.completedSessions")}
              </h3>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">
                {completedSessions}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Bookings Chart */}
      <div className="mb-6 sm:mb-8">
        <DailyBookingsChart bookings={bookings} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">
            {t("home.recentBookings")}
          </h2>
          {customers.length === 0 ? (
            <div className="text-center py-6 sm:py-8">
              <p className="text-gray-500 mb-4">{t("home.noCustomers")}</p>
              <button
                onClick={() => (window.location.href = "/customers")}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
              >
                {t("home.addFirstCustomer")}
              </button>
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="text-center py-6 sm:py-8">
              <p className="text-gray-500 mb-4">{t("home.noBookings")}</p>
              <button
                onClick={() => (window.location.href = "/calendar")}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
              >
                {t("home.scheduleFirst")}
              </button>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-gray-50 rounded-lg space-y-2 sm:space-y-0"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm sm:text-base">
                      {booking.customerName}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {booking.service} -{" "}
                      {new Date(booking.date).toLocaleDateString()}{" "}
                      {booking.time}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full self-start sm:self-auto ${
                      booking.status === "confirmed"
                        ? "bg-green-100 text-green-800"
                        : booking.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {t(`common.${booking.status}`)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">
            {t("home.quickActions")}
          </h2>
          <div className="space-y-3">
            <button
              onClick={() => (window.location.href = "/calendar")}
              className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-blue-600 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span className="font-medium text-blue-900 text-sm sm:text-base">
                  {t("home.scheduleSession")}
                </span>
              </div>
            </button>
            <button
              onClick={() => (window.location.href = "/customers")}
              className="w-full text-left p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-600 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                <span className="font-medium text-green-900 text-sm sm:text-base">
                  {t("home.viewCustomers")}
                </span>
              </div>
            </button>
            <button
              onClick={() => (window.location.href = "/finance")}
              className="w-full text-left p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-purple-600 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
                <span className="font-medium text-purple-900 text-sm sm:text-base">
                  {t("home.recordPayment")}
                </span>
              </div>
            </button>
            <button
              onClick={() => (window.location.href = "/finance")}
              className="w-full text-left p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-orange-600 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                <span className="font-medium text-orange-900 text-sm sm:text-base">
                  {t("home.viewAnalytics")}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

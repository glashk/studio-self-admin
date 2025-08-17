import { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import {
  bookingService,
  customerService,
  transactionService,
  type Booking,
  type Customer,
  type Transaction,
} from "../firebase/services";

interface Profile {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export default function Profile() {
  const { t } = useLanguage();
  const [currency, setCurrency] = useState("USD");

  // Real-time statistics state
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [monthlyNetProfit, setMonthlyNetProfit] = useState(0);
  const [todayBookings, setTodayBookings] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [netProfit, setNetProfit] = useState(0);
  const [averageSessionPrice, setAverageSessionPrice] = useState(0);
  const [loading, setLoading] = useState(true);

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

  // Subscribe to real-time updates for statistics
  useEffect(() => {
    const unsubscribeBookings = bookingService.subscribe(
      (bookingsData: Booking[]) => {
        // Set bookings for chart
        // setBookings(bookingsData); // This line is removed

        // Calculate today's bookings
        const today = new Date().toISOString().split("T")[0];
        const todayBookingsCount = bookingsData.filter(
          (booking) => booking.date === today
        ).length;
        setTodayBookings(todayBookingsCount);

        // Calculate total sessions (all bookings)
        setTotalSessions(bookingsData.length);

        // Calculate completed sessions (confirmed and past date bookings)
        const now = new Date();
        const completedCount = bookingsData.filter((booking) => {
          const bookingDate = new Date(booking.date);
          // Consider a session completed if:
          // 1. It's marked as confirmed, OR
          // 2. The scheduled date has passed (past sessions)
          return (
            booking.status === "confirmed" ||
            (bookingDate < now && booking.status !== "cancelled")
          );
        }).length;
        setCompletedSessions(completedCount);
      }
    );

    const unsubscribeCustomers = customerService.subscribe(
      (customersData: Customer[]) => {
        setTotalCustomers(customersData.length);
      }
    );

    const unsubscribeTransactions = transactionService.subscribe(
      (transactionsData: Transaction[]) => {
        // Calculate monthly revenue (income transactions for current month)
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const monthlyIncome = transactionsData
          .filter(
            (transaction) =>
              transaction.type === "income" &&
              new Date(transaction.date).getMonth() === currentMonth &&
              new Date(transaction.date).getFullYear() === currentYear
          )
          .reduce((total, transaction) => total + transaction.amount, 0);

        // Calculate monthly expenses (expense transactions for current month)
        const monthlyExpenses = transactionsData
          .filter(
            (transaction) =>
              transaction.type === "expense" &&
              new Date(transaction.date).getMonth() === currentMonth &&
              new Date(transaction.date).getFullYear() === currentYear
          )
          .reduce((total, transaction) => total + transaction.amount, 0);

        // Calculate monthly net profit
        const monthlyNetProfit = monthlyIncome - monthlyExpenses;

        // Calculate total revenue (all income transactions)
        const totalIncome = transactionsData
          .filter((transaction) => transaction.type === "income")
          .reduce((total, transaction) => total + transaction.amount, 0);

        // Calculate total expenses (all expense transactions)
        const totalExpenses = transactionsData
          .filter((transaction) => transaction.type === "expense")
          .reduce((total, transaction) => total + transaction.amount, 0);

        // Calculate net profit
        const netProfit = totalIncome - totalExpenses;

        // Calculate average session price
        const incomeTransactions = transactionsData.filter(
          (transaction) => transaction.type === "income"
        );
        const averagePrice =
          incomeTransactions.length > 0
            ? totalIncome / incomeTransactions.length
            : 0;

        setMonthlyRevenue(monthlyIncome);
        setMonthlyExpenses(monthlyExpenses);
        setMonthlyNetProfit(monthlyNetProfit);
        setTotalRevenue(totalIncome);
        setTotalExpenses(totalExpenses);
        setNetProfit(netProfit);
        setAverageSessionPrice(averagePrice);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeBookings();
      unsubscribeCustomers();
      unsubscribeTransactions();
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

  // Initialize profile from localStorage or use defaults
  const [profile, setProfile] = useState<Profile>(() => {
    try {
      const savedProfile = localStorage.getItem("studio-profile");
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        console.log("Loaded saved profile:", parsed);
        return parsed;
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }

    const defaults = {
      name: "Studio Owner",
      email: "owner@studioself.com",
      phone: "+1 (555) 123-4567",
      address: "123 Studio Street, City, State 12345",
    };
    console.log("Using default profile:", defaults);
    return defaults;
  });

  // Save profile to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("studio-profile", JSON.stringify(profile));
      console.log("Profile saved to localStorage:", profile);
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  }, [profile]);

  const handleProfileChange = (key: keyof Profile, value: string) => {
    console.log("Profile change:", key, "=", value);
    setProfile((prev) => {
      const newProfile = {
        ...prev,
        [key]: value,
      };
      console.log("New profile state:", newProfile);
      return newProfile;
    });
  };

  const handleSave = () => {
    // Force a save to localStorage
    try {
      localStorage.setItem("studio-profile", JSON.stringify(profile));
      console.log("Profile manually saved:", profile);
      alert("Profile saved successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Error saving profile!");
    }
  };

  const handleReset = () => {
    const defaults = {
      name: "Studio Owner",
      email: "owner@studioself.com",
      phone: "+1 (555) 123-4567",
      address: "123 Studio Street, City, State 12345",
    };
    setProfile(defaults);
    console.log("Profile reset to defaults");
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {t("profile.title")}
      </h1>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">{t("common.loading")}</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Personal Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {t("profile.personalInfo")}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("common.name")}
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => handleProfileChange("name", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("common.email")}
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleProfileChange("email", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("common.phone")}
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => handleProfileChange("phone", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("common.address")}
                </label>
                <textarea
                  value={profile.address}
                  onChange={(e) =>
                    handleProfileChange("address", e.target.value)
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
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
                  Reset to Defaults
                </button>
              </div>
            </div>
          </div>

          {/* Studio Statistics */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {t("profile.studioStats")}
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">
                  {t("home.totalCustomers")}
                </span>
                <span className="font-semibold text-gray-900">
                  {totalCustomers}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">
                  {t("home.completedSessions")}
                </span>
                <span className="font-semibold text-gray-900">
                  {completedSessions}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Total Sessions</span>
                <span className="font-semibold text-gray-900">
                  {totalSessions}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">
                  {t("home.monthlyRevenue")}
                </span>
                <span className="font-semibold text-gray-900">
                  {getCurrencySymbol(currency)}
                  {monthlyRevenue.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">
                  {t("home.monthlyExpenses")}
                </span>
                <span className="font-semibold text-gray-900">
                  {getCurrencySymbol(currency)}
                  {monthlyExpenses.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">
                  {t("home.monthlyNetProfit")}
                </span>
                <span className="font-semibold text-gray-900">
                  {getCurrencySymbol(currency)}
                  {monthlyNetProfit.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">{t("home.todayBookings")}</span>
                <span className="font-semibold text-gray-900">
                  {todayBookings}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Total Revenue</span>
                <span className="font-semibold text-gray-900">
                  {getCurrencySymbol(currency)}
                  {totalRevenue.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Total Expenses</span>
                <span className="font-semibold text-gray-900">
                  {getCurrencySymbol(currency)}
                  {totalExpenses.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Net Profit</span>
                <span className="font-semibold text-gray-900">
                  {getCurrencySymbol(currency)}
                  {netProfit.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Average Session Price</span>
                <span className="font-semibold text-gray-900">
                  {getCurrencySymbol(currency)}
                  {averageSessionPrice.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

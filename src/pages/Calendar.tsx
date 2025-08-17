import { useState, useEffect } from "react";
import {
  bookingService,
  customerService,
  transactionService,
  type Booking,
  type Customer,
} from "../firebase/services";
import { useLanguage } from "../contexts/LanguageContext";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  const [newBooking, setNewBooking] = useState<
    Omit<Booking, "id" | "createdAt">
  >({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    date: "",
    time: "",
    service: "",
    duration: 60,
    status: "pending",
    notes: "",
  });

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [isNewCustomer, setIsNewCustomer] = useState(false);

  // Manual price input for the session
  const [sessionPrice, setSessionPrice] = useState<number>(89);

  // Daily booking tracker
  const [dailyBookings, setDailyBookings] = useState<Record<string, number>>(
    {}
  );
  const [dailyCreatedBookings, setDailyCreatedBookings] = useState<
    Record<string, number>
  >({});

  // Function to calculate daily booking counts (by scheduled date)
  const calculateDailyBookings = (bookings: Booking[]) => {
    const dailyCounts: Record<string, number> = {};

    bookings.forEach((booking) => {
      const date = booking.date;
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
    });

    setDailyBookings(dailyCounts);
  };

  // Function to calculate daily created booking counts (by creation date)
  const calculateDailyCreatedBookings = (bookings: Booking[]) => {
    const dailyCreatedCounts: Record<string, number> = {};

    bookings.forEach((booking) => {
      const createdDate = new Date(booking.createdAt)
        .toISOString()
        .split("T")[0];
      dailyCreatedCounts[createdDate] =
        (dailyCreatedCounts[createdDate] || 0) + 1;
    });

    setDailyCreatedBookings(dailyCreatedCounts);
  };

  // Function to get today's booking count
  const getTodayBookingsCount = () => {
    const today = new Date().toISOString().split("T")[0];
    return dailyBookings[today] || 0;
  };

  // Function to get current month's total bookings
  const getCurrentMonthBookingsCount = () => {
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    return bookings.filter((booking) => {
      const bookingDate = new Date(booking.date);
      return (
        bookingDate.getMonth() === currentMonth &&
        bookingDate.getFullYear() === currentYear
      );
    }).length;
  };

  // Function to get current week's total bookings
  const getCurrentWeekBookingsCount = () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // End of week (Saturday)
    endOfWeek.setHours(23, 59, 59, 999);

    return bookings.filter((booking) => {
      const bookingDate = new Date(booking.date);
      return bookingDate >= startOfWeek && bookingDate <= endOfWeek;
    }).length;
  };

  // Function to get today's created booking count
  const getTodayCreatedBookingsCount = () => {
    const today = new Date().toISOString().split("T")[0];
    return dailyCreatedBookings[today] || 0;
  };

  // Function to get current week's created bookings count
  const getCurrentWeekCreatedBookingsCount = () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // End of week (Saturday)
    endOfWeek.setHours(23, 59, 59, 999);

    return bookings.filter((booking) => {
      const createdDate = new Date(booking.createdAt);
      return createdDate >= startOfWeek && createdDate <= endOfWeek;
    }).length;
  };

  // Function to get current month's created bookings count
  const getCurrentMonthCreatedBookingsCount = () => {
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    return bookings.filter((booking) => {
      const createdDate = new Date(booking.createdAt);
      return (
        createdDate.getMonth() === currentMonth &&
        createdDate.getFullYear() === currentYear
      );
    }).length;
  };

  const services = [
    { value: "professional", label: t("calendar.services.professional") },
    { value: "family", label: t("calendar.services.family") },
    { value: "engagement", label: t("calendar.services.engagement") },
    { value: "wedding", label: t("calendar.services.wedding") },
    { value: "corporate", label: t("calendar.services.corporate") },
    { value: "creative", label: t("calendar.services.creative") },
    { value: "senior", label: t("calendar.services.senior") },
  ];

  // Subscribe to real-time updates for bookings and customers
  useEffect(() => {
    const unsubscribeBookings = bookingService.subscribe((bookingsData) => {
      setBookings(bookingsData);
      calculateDailyBookings(bookingsData); // Update daily bookings when bookings change
      calculateDailyCreatedBookings(bookingsData); // Update daily created bookings when bookings change
    });

    const unsubscribeCustomers = customerService.subscribe((customersData) => {
      setCustomers(customersData);
      setLoading(false);
    });

    return () => {
      unsubscribeBookings();
      unsubscribeCustomers();
    };
  }, []);

  // Update booking form when customer is selected (or cleared for new customer)
  useEffect(() => {
    if (selectedCustomerId && !isNewCustomer) {
      const customer = customers.find((c) => c.id === selectedCustomerId);
      if (customer) {
        setNewBooking({
          ...newBooking,
          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone,
        });
      }
    }
  }, [selectedCustomerId, customers, isNewCustomer]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getBookingsForDate = (date: Date) => {
    if (!date || !bookings) return [];
    const dateString = date.toISOString().split("T")[0];
    return bookings.filter((booking) => booking && booking.date === dateString);
  };

  const handleAddBooking = async () => {
    try {
      let customerId = selectedCustomerId;

      // If this is a new customer, create them first
      if (isNewCustomer) {
        const newCustomer = await customerService.create({
          name: newBooking.customerName,
          email: newBooking.customerEmail,
          phone: newBooking.customerPhone,
          address: "",
          joinDate: new Date().toISOString().split("T")[0],
          notes: "",
          status: "active",
          totalBookings: 0,
          totalSpent: 0,
          lastVisit: "-",
        });
        customerId = newCustomer;
      }

      // Update customer's totalBookings and lastVisit
      if (customerId) {
        const customer = customers.find((c) => c.id === customerId);
        if (customer) {
          await customerService.update(customerId, {
            totalBookings: customer.totalBookings + 1,
            lastVisit: new Date().toISOString().split("T")[0],
          });
        }
      }

      // Create the booking
      const bookingId = await bookingService.create(newBooking);

      // Automatically create income transaction for the session
      const transactionDescription = `${newBooking.service} session - ${newBooking.duration} minutes`;

      await transactionService.create({
        date: newBooking.date,
        description: transactionDescription,
        amount: sessionPrice,
        type: "income",
        category: "portrait",
        customer: newBooking.customerName,
        notes: `Booking ID: ${bookingId}. ${newBooking.notes || ""}`.trim(),
      });

      // Update customer's totalSpent
      if (customerId) {
        const customer = customers.find((c) => c.id === customerId);
        if (customer) {
          await customerService.update(customerId, {
            totalSpent: customer.totalSpent + sessionPrice,
          });
        }
      }

      // Show success message with transaction details
      alert(
        `${t("calendar.bookingSuccess")}\n\nSession: ${
          newBooking.service
        }\nDuration: ${
          newBooking.duration
        } minutes\nIncome: ${sessionPrice} GEL\n\n${t(
          "calendar.incomeRecorded"
        )}`
      );

      setNewBooking({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        date: "",
        time: "",
        service: "",
        duration: 60,
        status: "pending",
        notes: "",
      });
      setSelectedCustomerId("");
      setIsNewCustomer(false);
      setShowBookingForm(false);
      setSessionPrice(89); // Reset price to default
    } catch (error) {
      console.error("Error adding booking:", error);
      alert("Failed to add booking. Please try again.");
    }
  };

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
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {t("calendar.title")}
        </h1>
        <button
          onClick={() => setShowBookingForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          {t("calendar.newBooking")}
        </button>
      </div>

      {/* Calendar Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() =>
            setCurrentDate(
              new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
            )
          }
          className="p-2 rounded hover:bg-gray-100"
        >
          {t("common.previous")}
        </button>
        <h2 className="text-xl font-semibold">
          {currentDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <button
          onClick={() =>
            setCurrentDate(
              new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
            )
          }
          className="p-2 rounded hover:bg-gray-100"
        >
          {t("common.next")}
        </button>
      </div>

      {/* Daily Booking Tracker */}
      <div className="mb-6">
        {/* Section Headers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              📅 {t("calendar.scheduledBookings")}
            </h3>
            <p className="text-sm text-gray-600">
              {t("calendar.scheduledBookingsDesc")}
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              ➕ {t("calendar.createdBookings")}
            </h3>
            <p className="text-sm text-gray-600">
              {t("calendar.createdBookingsDesc")}
            </p>
          </div>
        </div>

        {/* Tracker Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* Scheduled Bookings Section */}
          <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-full">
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
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  {t("calendar.todayBookings")}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {getTodayBookingsCount()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-full">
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
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  {t("calendar.thisWeek")}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {getCurrentWeekBookingsCount()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-orange-500">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-full">
                <svg
                  className="w-6 h-6 text-orange-600"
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
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  {t("calendar.thisMonth")}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {getCurrentMonthBookingsCount()}
                </p>
              </div>
            </div>
          </div>

          {/* Created Bookings Section */}
          <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-indigo-500">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-full">
                <svg
                  className="w-6 h-6 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  {t("calendar.createdToday")}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {getTodayCreatedBookingsCount()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-teal-500">
            <div className="flex items-center">
              <div className="p-2 bg-teal-100 rounded-full">
                <svg
                  className="w-6 h-6 text-teal-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  {t("calendar.createdThisWeek")}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {getCurrentWeekCreatedBookingsCount()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-purple-500">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-full">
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
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  {t("calendar.totalBookings")}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {bookings.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Day Headers */}
          <div className="grid grid-cols-7 bg-gray-50">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="p-3 text-center text-sm font-medium text-gray-500"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {getDaysInMonth(currentDate).map((date, index) => (
              <div
                key={index}
                className={`min-h-[120px] p-2 border border-gray-200 ${
                  date ? "bg-white" : "bg-gray-50"
                }`}
              >
                {date && (
                  <>
                    <div className="text-sm font-medium text-gray-900 mb-1">
                      {date.getDate()}
                    </div>
                    <div className="space-y-1">
                      {getBookingsForDate(date).map((booking) => (
                        <div
                          key={booking?.id || Math.random()}
                          className="text-xs p-1 bg-blue-100 text-blue-800 rounded truncate"
                          title={`${booking?.customerName || "Unknown"} - ${
                            booking?.service || "Unknown"
                          }`}
                        >
                          {booking?.customerName || "Unknown"} -{" "}
                          {booking?.service || "Unknown"}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Bookings */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {t("calendar.upcomingBookings")}
          </h3>
          {bookings.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-500">{t("calendar.noBookings")}</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="divide-y divide-gray-200">
                {bookings
                  .filter((booking) => new Date(booking.date) >= new Date())
                  .sort(
                    (a, b) =>
                      new Date(a.date).getTime() - new Date(b.date).getTime()
                  )
                  .slice(0, 5)
                  .map((booking) => (
                    <div key={booking.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {booking.customerName}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {booking.service} -{" "}
                            {new Date(booking.date).toLocaleDateString()}{" "}
                            {booking.time}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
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
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Add Booking Modal */}
        {showBookingForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {t("calendar.newBooking")}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("calendar.customerType")}
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="customerType"
                        checked={!isNewCustomer}
                        onChange={() => {
                          setIsNewCustomer(false);
                          setSelectedCustomerId("");
                          setNewBooking({
                            ...newBooking,
                            customerName: "",
                            customerEmail: "",
                            customerPhone: "",
                          });
                        }}
                        className="mr-2"
                      />
                      {t("calendar.existingCustomer")}
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="customerType"
                        checked={isNewCustomer}
                        onChange={() => {
                          setIsNewCustomer(true);
                          setSelectedCustomerId("");
                          setNewBooking({
                            ...newBooking,
                            customerName: "",
                            customerEmail: "",
                            customerPhone: "",
                          });
                        }}
                        className="mr-2"
                      />
                      {t("calendar.newCustomer")}
                    </label>
                  </div>
                </div>

                {!isNewCustomer ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t("calendar.selectCustomer")}
                    </label>
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">{t("calendar.chooseCustomer")}</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} - {customer.email}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("calendar.customerName")}
                      </label>
                      <input
                        type="text"
                        value={newBooking.customerName}
                        onChange={(e) =>
                          setNewBooking({
                            ...newBooking,
                            customerName: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("calendar.customerEmail")}
                      </label>
                      <input
                        type="email"
                        value={newBooking.customerEmail}
                        onChange={(e) =>
                          setNewBooking({
                            ...newBooking,
                            customerEmail: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("calendar.customerPhone")}
                      </label>
                      <input
                        type="tel"
                        value={newBooking.customerPhone}
                        onChange={(e) =>
                          setNewBooking({
                            ...newBooking,
                            customerPhone: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </>
                )}

                {selectedCustomerId && !isNewCustomer && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("calendar.customerName")}
                      </label>
                      <input
                        type="text"
                        value={newBooking.customerName}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("calendar.customerEmail")}
                      </label>
                      <input
                        type="email"
                        value={newBooking.customerEmail}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t("calendar.customerPhone")}
                      </label>
                      <input
                        type="tel"
                        value={newBooking.customerPhone}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("calendar.bookingDate")}
                  </label>
                  <input
                    type="date"
                    value={newBooking.date}
                    onChange={(e) =>
                      setNewBooking({ ...newBooking, date: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("calendar.bookingTime")}
                  </label>
                  <input
                    type="time"
                    value={newBooking.time}
                    onChange={(e) =>
                      setNewBooking({ ...newBooking, time: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("calendar.bookingService")}
                  </label>
                  <select
                    value={newBooking.service}
                    onChange={(e) =>
                      setNewBooking({ ...newBooking, service: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t("calendar.selectService")}</option>
                    {services.map((service) => (
                      <option key={service.value} value={service.value}>
                        {service.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("calendar.bookingDuration")}
                  </label>
                  <input
                    type="number"
                    value={newBooking.duration}
                    onChange={(e) =>
                      setNewBooking({
                        ...newBooking,
                        duration: parseInt(e.target.value),
                      })
                    }
                    min="30"
                    step="30"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("calendar.sessionCost")} (GEL)
                  </label>
                  <input
                    type="number"
                    value={sessionPrice}
                    onChange={(e) =>
                      setSessionPrice(parseFloat(e.target.value) || 0)
                    }
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="89"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("calendar.bookingNotes")}
                  </label>
                  <textarea
                    value={newBooking.notes}
                    onChange={(e) =>
                      setNewBooking({ ...newBooking, notes: e.target.value })
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("common.optional")}
                  />
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => {
                      setShowBookingForm(false);
                      setSelectedCustomerId("");
                      setIsNewCustomer(false);
                      setNewBooking({
                        customerName: "",
                        customerEmail: "",
                        customerPhone: "",
                        date: "",
                        time: "",
                        service: "",
                        duration: 60,
                        status: "pending",
                        notes: "",
                      });
                      setSessionPrice(89); // Reset price to default
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    onClick={handleAddBooking}
                    disabled={
                      (!isNewCustomer && !selectedCustomerId) ||
                      (isNewCustomer &&
                        (!newBooking.customerName ||
                          !newBooking.customerEmail)) ||
                      !newBooking.date ||
                      !newBooking.time ||
                      !newBooking.service ||
                      sessionPrice <= 0
                    }
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {t("calendar.addBooking")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

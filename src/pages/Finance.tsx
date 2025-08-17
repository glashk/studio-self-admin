import { useState, useEffect } from "react";
import {
  transactionService,
  customerService,
  type Transaction,
  type Customer,
} from "../firebase/services";
import { useLanguage } from "../contexts/LanguageContext";

export default function Finance() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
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

  const [newTransaction, setNewTransaction] = useState<
    Omit<Transaction, "id" | "createdAt">
  >({
    date: new Date().toISOString().split("T")[0],
    description: "",
    amount: 0,
    type: "income",
    category: "",
    customer: "",
    notes: "",
  });

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [isNewCustomer, setIsNewCustomer] = useState(false);

  const categories = {
    income: [
      { value: "portrait", label: t("finance.categories.portrait") },
      { value: "wedding", label: t("finance.categories.wedding") },
      { value: "corporate", label: t("finance.categories.corporate") },
      { value: "prints", label: t("finance.categories.prints") },
      { value: "otherIncome", label: t("finance.categories.otherIncome") },
    ],
    expense: [
      { value: "equipment", label: t("finance.categories.equipment") },
      { value: "rent", label: t("finance.categories.rent") },
      { value: "marketing", label: t("finance.categories.marketing") },
      { value: "insurance", label: t("finance.categories.insurance") },
      { value: "software", label: t("finance.categories.software") },
      { value: "otherExpenses", label: t("finance.categories.otherExpenses") },
    ],
  };

  // Subscribe to real-time updates for transactions and customers
  useEffect(() => {
    const unsubscribeTransactions = transactionService.subscribe(
      (transactionsData) => {
        setTransactions(transactionsData);
      }
    );

    const unsubscribeCustomers = customerService.subscribe((customersData) => {
      setCustomers(customersData);
      setLoading(false);
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeCustomers();
    };
  }, []);

  // Update transaction form when customer is selected (or cleared for new customer)
  useEffect(() => {
    if (selectedCustomerId && !isNewCustomer) {
      const customer = customers.find((c) => c.id === selectedCustomerId);
      if (customer) {
        setNewTransaction({
          ...newTransaction,
          customer: customer.name,
        });
      }
    }
  }, [selectedCustomerId, customers, isNewCustomer]);

  const handleAddTransaction = async () => {
    try {
      let customerId = selectedCustomerId;

      // If this is a new customer and an income transaction, create them first
      if (isNewCustomer && newTransaction.type === "income") {
        const newCustomer = await customerService.create({
          name: newTransaction.customer || "",
          email: "",
          phone: "",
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

      await transactionService.create(newTransaction);

      // If this is an income transaction, update customer's totalSpent
      if (newTransaction.type === "income" && customerId) {
        const customer = customers.find((c) => c.id === customerId);
        if (customer) {
          await customerService.update(customerId, {
            totalSpent: customer.totalSpent + newTransaction.amount,
          });
        }
      }

      setNewTransaction({
        date: new Date().toISOString().split("T")[0],
        description: "",
        amount: 0,
        type: "income",
        category: "",
        customer: "",
        notes: "",
      });
      setSelectedCustomerId("");
      setIsNewCustomer(false);
      setShowAddForm(false);
    } catch (error) {
      console.error("Error adding transaction:", error);
      alert("Failed to add transaction. Please try again.");
    }
  };

  // Filter transactions based on type and category
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesType = filterType === "all" || transaction.type === filterType;
    const matchesCategory =
      filterCategory === "all" || transaction.category === filterCategory;
    return matchesType && matchesCategory;
  });

  // Calculate financial metrics
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const netIncome = totalIncome - totalExpenses;

  const monthlyIncome = transactions
    .filter(
      (t) =>
        t.type === "income" &&
        new Date(t.date).getMonth() === new Date().getMonth()
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = transactions
    .filter(
      (t) =>
        t.type === "expense" &&
        new Date(t.date).getMonth() === new Date().getMonth()
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyNet = monthlyIncome - monthlyExpenses;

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
          {t("finance.title")}
        </h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          {t("finance.addTransaction")}
        </button>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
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
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">
                {t("finance.totalIncome")}
              </h3>
              <p className="text-2xl font-bold text-gray-900">
                {getCurrencySymbol(currency)}
                {totalIncome.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <svg
                className="w-6 h-6 text-red-600"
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
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">
                {t("finance.totalExpenses")}
              </h3>
              <p className="text-2xl font-bold text-gray-900">
                {getCurrencySymbol(currency)}
                {totalExpenses.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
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
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">
                {t("finance.netIncome")}
              </h3>
              <p
                className={`text-2xl font-bold ${
                  netIncome >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {getCurrencySymbol(currency)}
                {netIncome.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">
                {t("finance.thisMonth")}
              </h3>
              <p
                className={`text-2xl font-bold ${
                  monthlyNet >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {getCurrencySymbol(currency)}
                {monthlyNet.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {t("finance.monthlyIncome")}
          </h3>
          <p className="text-3xl font-bold text-green-600">
            {getCurrencySymbol(currency)}
            {monthlyIncome.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {t("finance.monthlyExpenses")}
          </h3>
          <p className="text-3xl font-bold text-red-600">
            {getCurrencySymbol(currency)}
            {monthlyExpenses.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {t("finance.netIncome")}
          </h3>
          <p
            className={`text-3xl font-bold ${
              monthlyNet >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {getCurrencySymbol(currency)}
            {monthlyNet.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          {t("finance.filters")}
        </h3>
        <div className="flex flex-col md:flex-row gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("common.type")}
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t("finance.allTypes")}</option>
              <option value="income">{t("common.income")}</option>
              <option value="expense">{t("common.expense")}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("common.category")}
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t("finance.allCategories")}</option>
              {filterType === "income" || filterType === "all"
                ? categories.income.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))
                : null}
              {filterType === "expense" || filterType === "all"
                ? categories.expense.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))
                : null}
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">
            {t("finance.transactions")}
          </h3>
        </div>
        {transactions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">{t("finance.noTransactions")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("common.date")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("common.description")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("common.category")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("common.customer")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("common.amount")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("common.type")}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(transaction.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {transaction.description}
                      </div>
                      {transaction.notes && (
                        <div className="text-sm text-gray-500">
                          {transaction.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {categories[
                        transaction.type as keyof typeof categories
                      ]?.find((c) => c.value === transaction.category)?.label ||
                        transaction.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {transaction.customer || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getCurrencySymbol(currency)}
                      {transaction.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          transaction.type === "income"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {t(`common.${transaction.type}`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Transaction Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t("finance.newTransaction")}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("finance.transactionDate")}
                </label>
                <input
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      date: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("finance.transactionType")}
                </label>
                <select
                  value={newTransaction.type}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      type: e.target.value as "income" | "expense",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="income">{t("common.income")}</option>
                  <option value="expense">{t("common.expense")}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("finance.transactionCategory")}
                </label>
                <select
                  value={newTransaction.category}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      category: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{t("finance.selectCategory")}</option>
                  {categories[
                    newTransaction.type as keyof typeof categories
                  ]?.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("finance.transactionDescription")}
                </label>
                <input
                  type="text"
                  value={newTransaction.description}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("finance.transactionAmount")}
                </label>
                <input
                  type="number"
                  value={newTransaction.amount}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      amount: parseFloat(e.target.value),
                    })
                  }
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {newTransaction.type === "income" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("finance.transactionCustomer")}
                  </label>
                  <div className="flex space-x-4 mb-3">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="customerType"
                        checked={!isNewCustomer}
                        onChange={() => {
                          setIsNewCustomer(false);
                          setSelectedCustomerId("");
                          setNewTransaction({
                            ...newTransaction,
                            customer: "",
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
                          setNewTransaction({
                            ...newTransaction,
                            customer: "",
                          });
                        }}
                        className="mr-2"
                      />
                      {t("calendar.newCustomer")}
                    </label>
                  </div>

                  {!isNewCustomer ? (
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">{t("finance.noCustomer")}</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} - {customer.email}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={newTransaction.customer}
                      onChange={(e) =>
                        setNewTransaction({
                          ...newTransaction,
                          customer: e.target.value,
                        })
                      }
                      placeholder={t("finance.enterCustomerName")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("finance.transactionNotes")}
                </label>
                <textarea
                  value={newTransaction.notes}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      notes: e.target.value,
                    })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setSelectedCustomerId("");
                    setIsNewCustomer(false);
                    setNewTransaction({
                      date: new Date().toISOString().split("T")[0],
                      description: "",
                      amount: 0,
                      type: "income",
                      category: "",
                      customer: "",
                      notes: "",
                    });
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                >
                  {t("common.cancel")}
                </button>
                <button
                  onClick={handleAddTransaction}
                  disabled={
                    !newTransaction.date ||
                    !newTransaction.description ||
                    !newTransaction.category ||
                    newTransaction.amount <= 0
                  }
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {t("finance.addTransaction")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

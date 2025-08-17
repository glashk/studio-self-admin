import React, { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

export type Language = "en" | "ka";

type TranslationKey =
  | "nav.home"
  | "nav.calendar"
  | "nav.customers"
  | "nav.finance"
  | "nav.profile"
  | "nav.settings"
  | "nav.logout"
  | "common.loading"
  | "common.cancel"
  | "common.save"
  | "common.edit"
  | "common.delete"
  | "common.add"
  | "common.search"
  | "common.filter"
  | "common.all"
  | "common.yes"
  | "common.no"
  | "common.status"
  | "common.actions"
  | "common.date"
  | "common.time"
  | "common.notes"
  | "common.description"
  | "common.amount"
  | "common.type"
  | "common.category"
  | "common.customer"
  | "common.service"
  | "common.duration"
  | "common.phone"
  | "common.email"
  | "common.name"
  | "common.address"
  | "common.income"
  | "common.expense"
  | "common.booking"
  | "common.bookings"
  | "common.revenue"
  | "common.expenses"
  | "common.netIncome"
  | "common.total"
  | "common.active"
  | "common.inactive"
  | "common.vip"
  | "common.confirmed"
  | "common.pending"
  | "common.cancelled"
  | "common.thisMonth"
  | "common.today"
  | "common.previous"
  | "common.next"
  | "common.minutes"
  | "common.sessions"
  | "common.never"
  | "common.optional"
  | "common.required"
  | "common.language"
  | "common.mon"
  | "common.tue"
  | "common.wed"
  | "common.thu"
  | "common.fri"
  | "common.sat"
  | "common.sun"
  | "common.jan"
  | "common.feb"
  | "common.mar"
  | "common.apr"
  | "common.may"
  | "common.jun"
  | "common.jul"
  | "common.aug"
  | "common.sep"
  | "common.oct"
  | "common.nov"
  | "common.dec"
  | "home.welcome"
  | "home.subtitle"
  | "home.todayBookings"
  | "home.totalCustomers"
  | "home.monthlyRevenue"
  | "home.completedSessions"
  | "home.monthlyExpenses"
  | "home.monthlyNetProfit"
  | "home.recentBookings"
  | "home.quickActions"
  | "home.scheduleSession"
  | "home.viewCustomers"
  | "home.recordPayment"
  | "home.viewAnalytics"
  | "home.noBookings"
  | "home.noCustomers"
  | "home.addFirstCustomer"
  | "home.scheduleFirst"
  | "home.dailyBookingsChart"
  | "home.chartDescription"
  | "home.last7Days"
  | "home.last30Days"
  | "home.lastYear"
  | "calendar.title"
  | "calendar.newBooking"
  | "calendar.customerType"
  | "calendar.existingCustomer"
  | "calendar.newCustomer"
  | "calendar.selectCustomer"
  | "calendar.chooseCustomer"
  | "calendar.customerName"
  | "calendar.customerEmail"
  | "calendar.customerPhone"
  | "calendar.bookingDate"
  | "calendar.bookingTime"
  | "calendar.bookingService"
  | "calendar.selectService"
  | "calendar.bookingDuration"
  | "calendar.bookingNotes"
  | "calendar.addBooking"
  | "calendar.upcomingBookings"
  | "calendar.noBookings"
  | "calendar.services.professional"
  | "calendar.services.family"
  | "calendar.services.engagement"
  | "calendar.services.wedding"
  | "calendar.services.corporate"
  | "calendar.services.creative"
  | "calendar.services.senior"
  | "calendar.sessionCost"
  | "calendar.sessionCost30min"
  | "calendar.sessionCost1hour"
  | "calendar.sessionCostCustom"
  | "calendar.bookingSuccess"
  | "calendar.incomeRecorded"
  | "calendar.todayBookings"
  | "calendar.thisMonth"
  | "calendar.totalBookings"
  | "calendar.thisWeek"
  | "calendar.createdToday"
  | "calendar.createdThisWeek"
  | "calendar.createdThisMonth"
  | "calendar.scheduledBookings"
  | "calendar.scheduledBookingsDesc"
  | "calendar.createdBookings"
  | "calendar.createdBookingsDesc"
  | "customers.title"
  | "customers.subtitle"
  | "customers.totalCustomers"
  | "customers.activeCustomers"
  | "customers.vipCustomers"
  | "customers.totalRevenue"
  | "customers.searchPlaceholder"
  | "customers.filterAllStatus"
  | "customers.filterActive"
  | "customers.filterInactive"
  | "customers.filterVip"
  | "customers.customer"
  | "customers.contact"
  | "customers.bookings"
  | "customers.revenue"
  | "customers.lastVisit"
  | "customers.joined"
  | "customers.noCustomers"
  | "customers.addBooking"
  | "customers.addIncome"
  | "finance.title"
  | "finance.addTransaction"
  | "finance.totalIncome"
  | "finance.totalExpenses"
  | "finance.netIncome"
  | "finance.thisMonth"
  | "finance.monthlyIncome"
  | "finance.monthlyExpenses"
  | "finance.portraitSessions"
  | "finance.totalExpensesLabel"
  | "finance.filters"
  | "finance.allTypes"
  | "finance.allCategories"
  | "finance.transactions"
  | "finance.noTransactions"
  | "finance.newTransaction"
  | "finance.transactionDate"
  | "finance.transactionType"
  | "finance.transactionCategory"
  | "finance.transactionDescription"
  | "finance.transactionAmount"
  | "finance.transactionCustomer"
  | "finance.transactionNotes"
  | "finance.selectCategory"
  | "finance.enterCustomerName"
  | "finance.noCustomer"
  | "finance.categories.portrait"
  | "finance.categories.wedding"
  | "finance.categories.corporate"
  | "finance.categories.prints"
  | "finance.categories.otherIncome"
  | "finance.categories.equipment"
  | "finance.categories.rent"
  | "finance.categories.marketing"
  | "finance.categories.insurance"
  | "finance.categories.software"
  | "finance.categories.otherExpenses"
  | "profile.title"
  | "profile.personalInfo"
  | "profile.studioStats"
  | "profile.editProfile"
  | "profile.saveChanges"
  | "settings.title"
  | "settings.general"
  | "settings.notifications"
  | "settings.studioName"
  | "settings.currency"
  | "settings.timezone"
  | "settings.resetDefaults"
  | "settings.newBookingNotifications"
  | "settings.paymentNotifications"
  | "settings.reminderNotifications"
  | "settings.emailNotifications"
  | "settings.newBookingNotificationsDesc"
  | "settings.paymentNotificationsDesc"
  | "settings.reminderNotificationsDesc"
  | "settings.emailNotificationsDesc";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

// Translations
const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    // Sidebar
    "nav.home": "Home",
    "nav.calendar": "Calendar",
    "nav.customers": "Customers",
    "nav.finance": "Finance",
    "nav.profile": "Profile",
    "nav.settings": "Settings",
    "nav.logout": "Logout",

    // Common
    "common.loading": "Loading...",
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.edit": "Edit",
    "common.delete": "Delete",
    "common.add": "Add",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.all": "All",
    "common.yes": "Yes",
    "common.no": "No",
    "common.status": "Status",
    "common.actions": "Actions",
    "common.date": "Date",
    "common.time": "Time",
    "common.notes": "Notes",
    "common.description": "Description",
    "common.amount": "Amount",
    "common.type": "Type",
    "common.category": "Category",
    "common.customer": "Customer",
    "common.service": "Service",
    "common.duration": "Duration",
    "common.phone": "Phone",
    "common.email": "Email",
    "common.name": "Name",
    "common.address": "Address",
    "common.income": "Income",
    "common.expense": "Expense",
    "common.booking": "Booking",
    "common.bookings": "Bookings",
    "common.revenue": "Revenue",
    "common.expenses": "Expenses",
    "common.netIncome": "Net Income",
    "common.total": "Total",
    "common.active": "Active",
    "common.inactive": "Inactive",
    "common.vip": "VIP",
    "common.confirmed": "Confirmed",
    "common.pending": "Pending",
    "common.cancelled": "Cancelled",
    "common.thisMonth": "This Month",
    "common.today": "Today",
    "common.previous": "Previous",
    "common.next": "Next",
    "common.minutes": "minutes",
    "common.sessions": "sessions",
    "common.never": "Never",
    "common.optional": "Optional",
    "common.required": "Required",
    "common.language": "Language",
    "common.mon": "Mon",
    "common.tue": "Tue",
    "common.wed": "Wed",
    "common.thu": "Thu",
    "common.fri": "Fri",
    "common.sat": "Sat",
    "common.sun": "Sun",
    "common.jan": "Jan",
    "common.feb": "Feb",
    "common.mar": "Mar",
    "common.apr": "Apr",
    "common.may": "May",
    "common.jun": "Jun",
    "common.jul": "Jul",
    "common.aug": "Aug",
    "common.sep": "Sep",
    "common.oct": "Oct",
    "common.nov": "Nov",
    "common.dec": "Dec",

    // Home page
    "home.welcome": "Welcome to Studio Self",
    "home.subtitle":
      "Your comprehensive self-portrait studio management dashboard",
    "home.todayBookings": "Today's Bookings",
    "home.totalCustomers": "Total Customers",
    "home.monthlyRevenue": "This Month's Revenue",
    "home.completedSessions": "Completed Sessions",
    "home.monthlyExpenses": "This Month's Expenses",
    "home.monthlyNetProfit": "This Month's Net Profit",
    "home.recentBookings": "Recent Bookings",
    "home.quickActions": "Quick Actions",
    "home.scheduleSession": "Schedule New Session",
    "home.viewCustomers": "View Customers",
    "home.recordPayment": "Record Payment",
    "home.viewAnalytics": "View Analytics",
    "home.noBookings": "No upcoming bookings. Schedule your first session!",
    "home.noCustomers":
      "No customers yet. Add customers first to start booking sessions!",
    "home.addFirstCustomer": "Add Your First Customer",
    "home.scheduleFirst": "Schedule Session",
    "home.dailyBookingsChart": "Daily Bookings Created",
    "home.chartDescription": "Shows how many new bookings you created each day",
    "home.last7Days": "Last 7 Days",
    "home.last30Days": "Last 30 Days",
    "home.lastYear": "Last Year",

    // Calendar page
    "calendar.title": "Studio Calendar",
    "calendar.newBooking": "New Booking",
    "calendar.customerType": "Customer Type",
    "calendar.existingCustomer": "Existing Customer",
    "calendar.newCustomer": "New Customer",
    "calendar.selectCustomer": "Select Customer",
    "calendar.chooseCustomer": "Choose a customer",
    "calendar.customerName": "Customer Name",
    "calendar.customerEmail": "Email",
    "calendar.customerPhone": "Phone",
    "calendar.bookingDate": "Date",
    "calendar.bookingTime": "Time",
    "calendar.bookingService": "Service",
    "calendar.selectService": "Select a service",
    "calendar.bookingDuration": "Duration (minutes)",
    "calendar.bookingNotes": "Notes",
    "calendar.addBooking": "Add Booking",
    "calendar.upcomingBookings": "Upcoming Bookings",
    "calendar.noBookings":
      "No bookings yet. Create your first booking to get started!",
    "calendar.services.professional": "Professional Portrait",
    "calendar.services.family": "Family Portrait",
    "calendar.services.engagement": "Engagement Session",
    "calendar.services.wedding": "Wedding Photography",
    "calendar.services.corporate": "Corporate Headshot",
    "calendar.services.creative": "Creative Portrait",
    "calendar.services.senior": "Senior Portrait",
    "calendar.sessionCost": "Session Cost",
    "calendar.sessionCost30min": "30 min session: $100",
    "calendar.sessionCost1hour": "1 hour session: $200",
    "calendar.sessionCostCustom": "Custom session: ${{amount}}",
    "calendar.bookingSuccess": "Booking successful!",
    "calendar.incomeRecorded": "Income recorded!",
    "calendar.todayBookings": "Today's Bookings",
    "calendar.thisMonth": "This Month",
    "calendar.totalBookings": "Total Bookings",
    "calendar.thisWeek": "This Week",
    "calendar.createdToday": "Created Today",
    "calendar.createdThisWeek": "Created This Week",
    "calendar.createdThisMonth": "Created This Month",
    "calendar.scheduledBookings": "Scheduled Bookings",
    "calendar.scheduledBookingsDesc": "Upcoming sessions you've scheduled",
    "calendar.createdBookings": "Created Bookings",
    "calendar.createdBookingsDesc": "Bookings you've created",

    // Customers page
    "customers.title": "Customers",
    "customers.subtitle":
      "Customers are automatically created when you add bookings or income",
    "customers.totalCustomers": "Total Customers",
    "customers.activeCustomers": "Active Customers",
    "customers.vipCustomers": "VIP Customers",
    "customers.totalRevenue": "Total Revenue",
    "customers.searchPlaceholder": "Search customers by name or email...",
    "customers.filterAllStatus": "All Status",
    "customers.filterActive": "Active",
    "customers.filterInactive": "Inactive",
    "customers.filterVip": "VIP",
    "customers.customer": "Customer",
    "customers.contact": "Contact",
    "customers.bookings": "Bookings",
    "customers.revenue": "Revenue",
    "customers.lastVisit": "Last Visit",
    "customers.joined": "Joined",
    "customers.noCustomers":
      "No customers yet. Customers are automatically created when you add bookings or income.",
    "customers.addBooking": "Add Booking",
    "customers.addIncome": "Add Income",

    // Finance page
    "finance.title": "Finance & Analytics",
    "finance.addTransaction": "Add Transaction",
    "finance.totalIncome": "Total Income",
    "finance.totalExpenses": "Total Expenses",
    "finance.netIncome": "Net Income",
    "finance.thisMonth": "This Month",
    "finance.monthlyIncome": "This Month's Income",
    "finance.monthlyExpenses": "This Month's Expenses",
    "finance.portraitSessions": "Portrait Sessions",
    "finance.totalExpensesLabel": "Total Expenses",
    "finance.filters": "Filters",
    "finance.allTypes": "All Types",
    "finance.allCategories": "All Categories",
    "finance.transactions": "Transactions",
    "finance.noTransactions":
      "No transactions yet. Add your first transaction to get started!",
    "finance.newTransaction": "Add New Transaction",
    "finance.transactionDate": "Date",
    "finance.transactionType": "Type",
    "finance.transactionCategory": "Category",
    "finance.transactionDescription": "Description",
    "finance.transactionAmount": "Amount",
    "finance.transactionCustomer": "Customer",
    "finance.transactionNotes": "Notes (Optional)",
    "finance.selectCategory": "Select a category",
    "finance.enterCustomerName": "Enter customer name",
    "finance.noCustomer": "No customer (general income)",
    "finance.categories.portrait": "Portrait Sessions",
    "finance.categories.wedding": "Wedding Photography",
    "finance.categories.corporate": "Corporate Events",
    "finance.categories.prints": "Print Sales",
    "finance.categories.otherIncome": "Other Income",
    "finance.categories.equipment": "Equipment",
    "finance.categories.rent": "Rent & Utilities",
    "finance.categories.marketing": "Marketing",
    "finance.categories.insurance": "Insurance",
    "finance.categories.software": "Software Subscriptions",
    "finance.categories.otherExpenses": "Other Expenses",

    // Profile page
    "profile.title": "Profile",
    "profile.personalInfo": "Personal Information",
    "profile.studioStats": "Studio Statistics",
    "profile.editProfile": "Edit Profile",

    // Settings page
    "settings.title": "Settings",
    "settings.general": "General Settings",
    "settings.notifications": "Notification Settings",
    "settings.studioName": "Studio Name",
    "settings.currency": "Currency",
    "settings.timezone": "Timezone",
    "settings.resetDefaults": "Reset Defaults",
    "settings.newBookingNotifications": "New Booking Notifications",
    "settings.paymentNotifications": "Payment Notifications",
    "settings.reminderNotifications": "Reminder Notifications",
    "settings.emailNotifications": "Email Notifications",
    "settings.newBookingNotificationsDesc":
      "Receive notifications for new bookings.",
    "settings.paymentNotificationsDesc":
      "Receive notifications for payment updates.",
    "settings.reminderNotificationsDesc":
      "Receive notifications for upcoming sessions.",
    "settings.emailNotificationsDesc":
      "Receive email notifications for important updates.",
    "profile.saveChanges": "Save Changes",
  },
  ka: {
    // Sidebar
    "nav.home": "მთავარი",
    "nav.calendar": "კალენდარი",
    "nav.customers": "კლიენტები",
    "nav.finance": "ფინანსები",
    "nav.profile": "პროფილი",
    "nav.settings": "პარამეტრები",
    "nav.logout": "გასვლა",

    // Common
    "common.loading": "იტვირთება...",
    "common.cancel": "გაუქმება",
    "common.save": "შენახვა",
    "common.edit": "რედაქტირება",
    "common.delete": "წაშლა",
    "common.add": "დამატება",
    "common.search": "ძიება",
    "common.filter": "ფილტრი",
    "common.all": "ყველა",
    "common.yes": "დიახ",
    "common.no": "არა",
    "common.status": "სტატუსი",
    "common.actions": "მოქმედებები",
    "common.date": "თარიღი",
    "common.time": "დრო",
    "common.notes": "შენიშვნები",
    "common.description": "აღწერა",
    "common.amount": "თანხა",
    "common.type": "ტიპი",
    "common.category": "კატეგორია",
    "common.customer": "კლიენტი",
    "common.service": "სერვისი",
    "common.duration": "ხანგრძლივობა",
    "common.phone": "ტელეფონი",
    "common.email": "ელ-ფოსტა",
    "common.name": "სახელი",
    "common.address": "მისამართი",
    "common.income": "შემოსავალი",
    "common.expense": "ხარჯი",
    "common.booking": "დაჯავშნა",
    "common.bookings": "დაჯავშნები",
    "common.revenue": "შემოსავალი",
    "common.expenses": "ხარჯები",
    "common.netIncome": "წმინდა შემოსავალი",
    "common.total": "სულ",
    "common.active": "აქტიური",
    "common.inactive": "არააქტიური",
    "common.vip": "VIP",
    "common.confirmed": "დადასტურებული",
    "common.pending": "მიმდინარე",
    "common.cancelled": "გაუქმებული",
    "common.thisMonth": "ეს თვე",
    "common.today": "დღეს",
    "common.previous": "წინა",
    "common.next": "შემდეგი",
    "common.minutes": "წუთი",
    "common.sessions": "სესია",
    "common.never": "არასდროს",
    "common.optional": "არასავალდებულო",
    "common.required": "სავალდებულო",
    "common.language": "ენა",
    "common.mon": "ორშ",
    "common.tue": "სამ",
    "common.wed": "ოთხ",
    "common.thu": "ხუთ",
    "common.fri": "პარ",
    "common.sat": "შაბ",
    "common.sun": "კვი",
    "common.jan": "იან",
    "common.feb": "თებ",
    "common.mar": "მარ",
    "common.apr": "აპრ",
    "common.may": "მაი",
    "common.jun": "ივნისი",
    "common.jul": "ივლ",
    "common.aug": "აგვ",
    "common.sep": "სექ",
    "common.oct": "ოქტ",
    "common.nov": "ნოე",
    "common.dec": "დეკ",

    // Home page
    "home.welcome": "კეთილი იყოს თქვენი მობრძანება Studio Self-ში",
    "home.subtitle": "თქვენი სრულყოფილი სელფ-პორტრეტის სტუდიის მართვის დაფა",
    "home.todayBookings": "დღევანდელი დაჯავშნები",
    "home.totalCustomers": "სულ კლიენტი",
    "home.monthlyRevenue": "ამ თვის შემოსავალი",
    "home.completedSessions": "დასრულებული სესიები",
    "home.monthlyExpenses": "ამ თვის ხარჯები",
    "home.monthlyNetProfit": "ამ თვის წმინდა შემოსავალი",
    "home.recentBookings": "ბოლო დაჯავშნები",
    "home.quickActions": "სწრაფი მოქმედებები",
    "home.scheduleSession": "ახალი სესიის დაჯავშნა",
    "home.viewCustomers": "კლიენტების ნახვა",
    "home.recordPayment": "გადახდის ჩაწერა",
    "home.viewAnalytics": "ანალიტიკის ნახვა",
    "home.noBookings":
      "არ არის მომავალი დაჯავშნები. დაჯავშეთ თქვენი პირველი სესია!",
    "home.noCustomers":
      "კლიენტები არ არის. დაამატეთ კლიენტები დაჯავშნის დასაწყებად!",
    "home.addFirstCustomer": "დაამატეთ თქვენი პირველი კლიენტი",
    "home.scheduleFirst": "სესიის დაჯავშნა",
    "home.dailyBookingsChart": "დღიური დაჯავშნები",
    "home.chartDescription":
      "აჩვენებს რამდენი ახალი ჯავშანი შექმენით ყოველ დღე",
    "home.last7Days": "ბოლო 7 დღე",
    "home.last30Days": "ბოლო 30 დღე",
    "home.lastYear": "ბოლო წელი",

    // Calendar page
    "calendar.title": "სტუდიის კალენდარი",
    "calendar.newBooking": "ახალი ჯავშანი",
    "calendar.customerType": "კლიენტის ტიპი",
    "calendar.existingCustomer": "არსებული კლიენტი",
    "calendar.newCustomer": "ახალი კლიენტი",
    "calendar.selectCustomer": "კლიენტის არჩევა",
    "calendar.chooseCustomer": "აირჩიეთ კლიენტი",
    "calendar.customerName": "კლიენტის სახელი",
    "calendar.customerEmail": "ელ-ფოსტა",
    "calendar.customerPhone": "ტელეფონი",
    "calendar.bookingDate": "თარიღი",
    "calendar.bookingTime": "დრო",
    "calendar.bookingService": "სერვისი",
    "calendar.selectService": "აირჩიეთ სერვისი",
    "calendar.bookingDuration": "ხანგრძლივობა (წუთი)",
    "calendar.bookingNotes": "შენიშვნები",
    "calendar.addBooking": "ჯავშნის დამატება",
    "calendar.upcomingBookings": "მომავალი ჯავშნები",
    "calendar.noBookings":
      "ჯავშნები არ არის. შექმენით თქვენი პირველი ჯავშანი დასაწყებად!",
    "calendar.services.professional": "პროფესიონალური პორტრეტი",
    "calendar.services.family": "ოჯახური პორტრეტი",
    "calendar.services.engagement": "საქორწინო სესია",
    "calendar.services.wedding": "საქორწინო ფოტოგრაფია",
    "calendar.services.corporate": "კორპორატიული პორტრეტი",
    "calendar.services.creative": "კრეატიული პორტრეტი",
    "calendar.services.senior": "სტუდენტური პორტრეტი",
    "calendar.sessionCost": "სესიის ღირებულება",
    "calendar.sessionCost30min": "30 წუთიანი სესია: $100",
    "calendar.sessionCost1hour": "1 საათიანი სესია: $200",
    "calendar.sessionCostCustom": "სხვა ხანგრძლივობის სესია: ${{amount}}",
    "calendar.bookingSuccess": "დაჯავშნა წარმატებულია!",
    "calendar.incomeRecorded": "შემოსავალი ჩაიწერა!",
    "calendar.todayBookings": "დღევანდელი დაჯავშნები",
    "calendar.thisMonth": "ეს თვე",
    "calendar.totalBookings": "სულ დაჯავშნები",
    "calendar.thisWeek": "ეს კვირა",
    "calendar.createdToday": "დღეს შექმნილი",
    "calendar.createdThisWeek": "ამ კვირაში შექმნილი",
    "calendar.createdThisMonth": "ამ თვის შექმნილი",
    "calendar.scheduledBookings": "დაჯავშნილი სესიები",
    "calendar.scheduledBookingsDesc": "მომავალი სესიები, რომლებიც დაჯავშნილია",
    "calendar.createdBookings": "შექმნილი ჯავშნები",
    "calendar.createdBookingsDesc": "ჯავშნები, რომლებიც შექმნილია",

    // Customers page
    "customers.title": "კლიენტები",
    "customers.subtitle":
      "კლიენტები ავტომატურად იქმნება დაჯავშნის ან შემოსავლის დამატებისას",
    "customers.totalCustomers": "სულ კლიენტი",
    "customers.activeCustomers": "აქტიური კლიენტები",
    "customers.vipCustomers": "VIP კლიენტები",
    "customers.totalRevenue": "სულ შემოსავალი",
    "customers.searchPlaceholder": "კლიენტების ძიება სახელით ან ელ-ფოსტით...",
    "customers.filterAllStatus": "ყველა სტატუსი",
    "customers.filterActive": "აქტიური",
    "customers.filterInactive": "არააქტიური",
    "customers.filterVip": "VIP",
    "customers.customer": "კლიენტი",
    "customers.contact": "კონტაქტი",
    "customers.bookings": "დაჯავშნები",
    "customers.revenue": "შემოსავალი",
    "customers.lastVisit": "ბოლო ვიზიტი",
    "customers.joined": "შეუერთდა",
    "customers.noCustomers":
      "კლიენტები არ არის. კლიენტები ავტომატურად იქმნება დაჯავშნის ან შემოსავლის დამატებისას.",
    "customers.addBooking": "დაჯავშნის დამატება",
    "customers.addIncome": "შემოსავლის დამატება",

    // Finance page
    "finance.title": "ფინანსები და ანალიტიკა",
    "finance.addTransaction": "ტრანზაქციის დამატება",
    "finance.totalIncome": "სულ შემოსავალი",
    "finance.totalExpenses": "სულ ხარჯები",
    "finance.netIncome": "წმინდა შემოსავალი",
    "finance.thisMonth": "ეს თვე",
    "finance.monthlyIncome": "ამ თვის შემოსავალი",
    "finance.monthlyExpenses": "ამ თვის ხარჯები",
    "finance.portraitSessions": "პორტრეტული სესიები",
    "finance.totalExpensesLabel": "სულ ხარჯები",
    "finance.filters": "ფილტრები",
    "finance.allTypes": "ყველა ტიპი",
    "finance.allCategories": "ყველა კატეგორია",
    "finance.transactions": "ტრანზაქციები",
    "finance.noTransactions":
      "ტრანზაქციები არ არის. დაამატეთ თქვენი პირველი ტრანზაქცია დასაწყებად!",
    "finance.newTransaction": "ახალი ტრანზაქციის დამატება",
    "finance.transactionDate": "თარიღი",
    "finance.transactionType": "ტიპი",
    "finance.transactionCategory": "კატეგორია",
    "finance.transactionDescription": "აღწერა",
    "finance.transactionAmount": "თანხა",
    "finance.transactionCustomer": "კლიენტი",
    "finance.transactionNotes": "შენიშვნები (არასავალდებულო)",
    "finance.selectCategory": "აირჩიეთ კატეგორია",
    "finance.enterCustomerName": "შეიყვანეთ კლიენტის სახელი",
    "finance.noCustomer": "კლიენტი არ არის (ზოგადი შემოსავალი)",
    "finance.categories.portrait": "პორტრეტული სესიები",
    "finance.categories.wedding": "საქორწინო ფოტოგრაფია",
    "finance.categories.corporate": "კორპორატიული ღონისძიებები",
    "finance.categories.prints": "ბეჭდვის გაყიდვა",
    "finance.categories.otherIncome": "სხვა შემოსავალი",
    "finance.categories.equipment": "აღჭურვილობა",
    "finance.categories.rent": "ქირა და კომუნალური",
    "finance.categories.marketing": "მარკეტინგი",
    "finance.categories.insurance": "დაზღვევა",
    "finance.categories.software": "პროგრამული უზრუნველყოფა",
    "finance.categories.otherExpenses": "სხვა ხარჯები",

    // Profile page
    "profile.title": "პროფილი",
    "profile.personalInfo": "პირადი ინფორმაცია",
    "profile.studioStats": "სტუდიის სტატისტიკა",
    "profile.editProfile": "პროფილის რედაქტირება",

    // Settings page
    "settings.title": "პარამეტრები",
    "settings.general": "ზოგადი პარამეტრები",
    "settings.notifications": "შეტყობინებების პარამეტრები",
    "settings.studioName": "სტუდიის სახელი",
    "settings.currency": "ვალუტა",
    "settings.timezone": "დროული ზონა",
    "settings.resetDefaults": "დეფოლტების გასუფთავება",
    "settings.newBookingNotifications": "ახალი დაჯავშნის შეტყობინებები",
    "settings.paymentNotifications": "გადახდის შეტყობინებები",
    "settings.reminderNotifications": "გამართვის გამოწვევის შეტყობინებები",
    "settings.emailNotifications": "ელ-ფოსტის შეტყობინებები",
    "settings.newBookingNotificationsDesc":
      "მიიღეთ შეტყობინებები ახალი დაჯავშნისთვის.",
    "settings.paymentNotificationsDesc":
      "მიიღეთ შეტყობინებები გადახდის განახლებისთვის.",
    "settings.reminderNotificationsDesc":
      "მიიღეთ შეტყობინებები მომავალი სესიებისთვის.",
    "settings.emailNotificationsDesc":
      "მიიღეთ შეტყობინებები მნიშვნელოვანი განახლებებისთვის.",
    "profile.saveChanges": "ცვლილებების შენახვა",
  },
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
}) => {
  // Get saved language from localStorage or default to English
  const [language, setLanguage] = useState<Language>(() => {
    // First try to get from studio-language
    const savedLanguage = localStorage.getItem("studio-language");
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "ka")) {
      return savedLanguage as Language;
    }

    // If not found, try to get from studio-settings
    try {
      const savedSettings = localStorage.getItem("studio-settings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (
          parsed.language &&
          (parsed.language === "en" || parsed.language === "ka")
        ) {
          return parsed.language as Language;
        }
      }
    } catch (error) {
      console.error("Error parsing settings:", error);
    }

    return "en";
  });

  // Save language to localStorage whenever it changes
  const handleLanguageChange = (lang: Language) => {
    console.log("LanguageContext: handleLanguageChange called with:", lang);
    setLanguage(lang);
    localStorage.setItem("studio-language", lang);
    console.log("LanguageContext: Updated studio-language in localStorage");

    // Also update the language in studio-settings if it exists
    try {
      const savedSettings = localStorage.getItem("studio-settings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        parsed.language = lang;
        localStorage.setItem("studio-settings", JSON.stringify(parsed));
        console.log(
          "LanguageContext: Updated studio-settings with new language"
        );
      }
    } catch (error) {
      console.error("LanguageContext: Error updating settings:", error);
    }
  };

  // Listen for settings changes from other components
  useEffect(() => {
    const handleSettingsUpdate = (event: CustomEvent) => {
      const settings = event.detail;
      console.log(
        "LanguageContext: Received settings-updated event:",
        settings
      );
      if (settings && settings.language && settings.language !== language) {
        console.log(
          "LanguageContext: Language updated from settings:",
          settings.language
        );
        setLanguage(settings.language);
        localStorage.setItem("studio-language", settings.language);
      }
    };

    // Listen for custom events
    window.addEventListener(
      "settings-updated",
      handleSettingsUpdate as EventListener
    );
    console.log("LanguageContext: Added settings-updated event listener");

    // Also check for direct localStorage changes
    const checkSettings = () => {
      try {
        const savedSettings = localStorage.getItem("studio-settings");
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          if (parsed.language && parsed.language !== language) {
            console.log(
              "LanguageContext: Language updated from localStorage:",
              parsed.language
            );
            setLanguage(parsed.language);
            localStorage.setItem("studio-language", parsed.language);
          }
        }
      } catch (error) {
        console.error("LanguageContext: Error checking settings:", error);
      }
    };

    // Check periodically and on storage events
    const interval = setInterval(checkSettings, 1000);
    window.addEventListener("storage", checkSettings);
    console.log(
      "LanguageContext: Added storage event listener and interval check"
    );

    return () => {
      window.removeEventListener(
        "settings-updated",
        handleSettingsUpdate as EventListener
      );
      window.removeEventListener("storage", checkSettings);
      clearInterval(interval);
      console.log("LanguageContext: Cleaned up event listeners");
    };
  }, [language]);

  const t = (key: TranslationKey): string => {
    return translations[language][key];
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage: handleLanguageChange, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

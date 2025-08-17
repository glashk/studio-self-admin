import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { LanguageProvider } from "./contexts/LanguageContext";
import Sidebar from "./components/Sidebar/SideBar";
import BottomNavigation from "./components/BottomNavigation";
import Home from "./pages/Home";
import Calendar from "./pages/Calendar";
import Customers from "./pages/Customers";
import Finance from "./pages/Finance";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

const App = () => {
  return (
    <LanguageProvider>
      <Router>
        <div className="flex min-h-screen bg-gray-50">
          <Sidebar>
            <div className="w-full min-h-screen pb-20 lg:pb-0">
              <Routes>
                <Route path="/" element={<Navigate to="/home" replace />} />
                <Route path="/home" element={<Home />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/finance" element={<Finance />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </div>
          </Sidebar>
          <BottomNavigation />
        </div>
      </Router>
    </LanguageProvider>
  );
};

export default App;

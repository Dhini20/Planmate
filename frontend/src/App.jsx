import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Home from './pages/Landing'; // Landing.jsx file eka Home kiyala import karanna
import CustomerDashBoard from './pages/CustomerDashBoard';
import VendorDashboard from './pages/VendorDashboard';

function App() {
  const [darkMode, setDarkMode] = useState(false);

  // Initialize AOS animations
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: false,
      mirror: true,
    });
  }, []);

  // Add dark/light mode class to <html> element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Dark mode button eka weda karannata me function eka Home component ekata pass karanna
  const toggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  return (
    <Router>
      <div className="min-h-screen bg-white text-black transition-colors duration-300 dark:bg-gray-900 dark:text-white">
        <Routes>
          <Route path="/" element={<Home darkMode={darkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/CustomerDashBoard" element={<CustomerDashBoard darkMode={darkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/vendor-dashboard" element={<VendorDashboard darkMode={darkMode} toggleDarkMode={toggleDarkMode} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
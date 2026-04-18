import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Home from './pages/Landing';
import CustomerDashBoard from './pages/CustomerDashBoard';
import VendorDashboard from './pages/VendorDashboard';
import AdminDashboard from './pages/AdminDashboard';


function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    } catch (e) { return false; }
  });

  // Initialize AOS animations
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: false,
      mirror: true,
    });
  }, []);

  // Add dark/light mode class to <html> element and persist preference
  useEffect(() => {
    try {
      if (darkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('darkMode', 'true');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('darkMode', 'false');
      }
    } catch (e) { /* ignore */ }
  }, [darkMode]);

  // Dark mode toggle function
  const toggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  return (
    <Router>
      <div className="min-h-screen bg-white text-black transition-colors duration-300 dark:bg-gray-900 dark:text-white">
        <Routes>
          <Route path="/" element={<Home darkMode={darkMode} toggleDarkMode={toggleDarkMode} />} />

          {/* Customer dashboard routes */}
          <Route path="/CustomerDashBoard" element={<CustomerDashBoard />} />
          <Route path="/VendorDashboard" element={<VendorDashboard />} />          
          <Route path="/admindashboard" element={<AdminDashboard />} />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
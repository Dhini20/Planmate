import React from "react";
import { UserCircleIcon } from "./Icons";

const Header = ({ navItems, activeLink, setActiveLink, handleLogout }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white shadow-lg dark:bg-gray-800 border-b border-indigo-100 dark:border-indigo-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
        {/* Brand / Logo */}
        <a
          href="#home"
          className="flex items-center space-x-2"
          onClick={(e) => {
            e.preventDefault();
            setActiveLink("Home");
          }}
        >
          <span className="text-2xl md:text-4xl font-bold font-['Baskerville Old Face',sans-serif] text-indigo-700 dark:text-indigo-300">
            PlanMate
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex space-x-6 lg:space-x-8">
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                setActiveLink(item.name);
              }}
              className={`flex items-center space-x-1 py-1 text-base font-semibold transition duration-150 ease-in-out 
              ${
                activeLink === item.name
                  ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400"
                  : "text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-300"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </a>
          ))}
        </nav>

        {/* Profile + Logout */}
        <div className="flex items-center space-x-4">
          <div className="h-10 w-10 hover:opacity-80 transition cursor-pointer">
            <UserCircleIcon className="w-full h-full text-indigo-600 dark:text-indigo-400" />
          </div>

          <button
            onClick={handleLogout}
            className="text-sm font-semibold text-red-600 hover:text-white hover:bg-red-600 border border-red-600 px-3 py-1 rounded-lg transition duration-200 hidden md:inline"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;

import React from "react";
import UpcomingBookingCard from "../../Components/UpcomingBookingCard";
import QuickLinksGrid from "../../Components/QuickLinksGrid";

// Mock data — replace with real data from your state/context/API
const mockStats = {
  totalBookings: 12,
  upcomingEvents: 3,
  completedEvents: 9,
  savedVendors: 5,
};

const mockRecommendations = [
  { id: 1, name: "Ocean View Banquet Hall", type: "Venue", rating: 4.8, img: "https://images.unsplash.com/photo-1595526114035-0d45ed18f28e?auto=format&fit=crop&w=300" },
  { id: 2, name: "Spice Garden Catering", type: "Catering", rating: 4.9, img: "https://images.unsplash.com/photo-1555396273-36796307c2d5?auto=format&fit=crop&w=300" },
];

const mockNotifications = [
  { id: 1, text: "Your booking for 'Beach Wedding' is confirmed!", time: "2 hours ago" },
  { id: 2, text: "New offer: 10% off decor packages this week!", time: "1 day ago" },
];

const HomeView = ({ upcomingBooking }) => (
  <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
    {/* Greeting & Title */}
    <div>
      <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Good afternoon, Nimali!</h1>
      <p className="text-gray-600 dark:text-gray-300 mt-1">Here’s what’s happening with your events.</p>
    </div>

    {/* Stats Overview */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[
        { label: "Total Bookings", value: mockStats.totalBookings, icon: "🎟️" },
        { label: "Upcoming", value: mockStats.upcomingEvents, icon: "📅" },
        { label: "Completed", value: mockStats.completedEvents, icon: "✅" },
        { label: "Saved Vendors", value: mockStats.savedVendors, icon: "❤️" },
      ].map((stat, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-center hover:shadow-md transition-shadow"
        >
          <div className="text-2xl mb-2">{stat.icon}</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
        </div>
      ))}
    </div>

    {/* Main Content: Booking + Welcome Banner */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <UpcomingBookingCard booking={upcomingBooking} />
      </div>

      <div className="lg:col-span-2 bg-gradient-to-br from-indigo-50 to-white dark:from-gray-800 dark:to-gray-900 p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="grid md:grid-cols-2 gap-6 items-center">
          <div className="h-48 md:h-60 rounded-xl overflow-hidden shadow-md ring-1 ring-gray-200 dark:ring-gray-700">
            <img
              src="https://media-api.xogrp.com/images/7cc7c0a6-e0cb-498e-b78f-ef77423d96e6"
              alt="Event planning in Matara"
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80";
              }}
            />
          </div>

          <div className="flex flex-col justify-center space-y-4">
            <p className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">Welcome back!</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Planning Partner</h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm md:text-base">
              Welcome to your personal space! Here, you can easily manage your bookings, explore personalized service recommendations, and enjoy exclusive offers made just for you. Whether you're booking a new service or checking your previous ones, everything is designed to give you a smooth, tailored, and enjoyable experience — all in one place.
            </p>
            <button className="self-start bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-sm transition duration-200 ease-in-out transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50">
              Browse Services
            </button>
          </div>
        </div>
      </div>
    </div>

    {/* Quick Actions */}
    <div>
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Quick Actions</h2>
        <a href="/bookings" className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 text-sm font-medium">View all</a>
      </div>
      <QuickLinksGrid />
    </div>

    {/* Personalized Recommendations */}
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recommended for You</h2>
        <a href="/services" className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 text-sm font-medium">Explore more</a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {mockRecommendations.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
          >
            <div className="h-32 overflow-hidden">
              <img
                src={item.img}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-gray-900 dark:text-white">{item.name}</h3>
                <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded">
                  ★ {item.rating}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.type}</p>
              <button className="mt-3 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 text-sm font-medium">
                View Details →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Recent Activity / Notifications */}
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        {mockNotifications.length > 0 ? (
          mockNotifications.map((note) => (
            <div key={note.id} className="p-4 flex items-start space-x-3">
              <div className="mt-1 w-2 h-2 bg-indigo-500 rounded-full"></div>
              <div>
                <p className="text-gray-900 dark:text-white text-sm">{note.text}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{note.time}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="p-6 text-center text-gray-500 dark:text-gray-400">
            No recent activity. Your events are all set!
          </div>
        )}
      </div>
    </div>
  </div>
);

export default HomeView;
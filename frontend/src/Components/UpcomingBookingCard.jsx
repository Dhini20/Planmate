import React from "react";
import { CalendarCheckIcon } from "./Icons";

const UpcomingBookingCard = ({ booking }) => (
  <div className="bg-indigo-600 text-white p-6 md:p-8 rounded-2xl shadow-xl relative overflow-hidden">
    <div className="absolute top-[-50px] right-[-50px] w-40 h-40 rounded-full bg-white opacity-10"></div>

    <div className="mb-4">
      <h3 className="text-xl font-extrabold flex items-center">
        <CalendarCheckIcon className="w-6 h-6 mr-2 text-yellow-300" />
        Upcoming Appointment
      </h3>
      <p className="text-sm font-medium text-yellow-300">Your Planning Partner</p>
    </div>

    <p className="text-sm mb-1">Service: {booking.service}</p>
    <p className="text-sm mb-4">Shop: {booking.shop}</p>

    <div className="flex justify-between items-end border-t border-white border-opacity-30 pt-4">
      <div>
        <p className="text-3xl font-extrabold">{booking.date}</p>
        <p className="text-base font-semibold">{booking.time}</p>
      </div>
      <button className="bg-white text-indigo-700 font-bold py-2 px-4 rounded-full shadow-md hover:bg-indigo-100">
        View Details
      </button>
    </div>
  </div>
);

export default UpcomingBookingCard;

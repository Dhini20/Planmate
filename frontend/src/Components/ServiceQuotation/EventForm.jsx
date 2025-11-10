import React from "react";

const EventForm = ({
  eventType,
  setEventType,
  numGuests,
  setNumGuests,
  totalBudget,
  setTotalBudget,
  eventTypes,
}) => (
  <div className="space-y-6">
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-2">
        Select Event Type 
      </label>
      <select
        value={eventType}
        onChange={(e) => setEventType(e.target.value)}
        className="w-full px-4 py-3 border border-indigo-300 bg-indigo-50 text-indigo-800 font-semibold rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-300"
      >
        <option value="" disabled hidden>
          Select Event Type
        </option>
        {eventTypes
          .filter((type) => type.value !== "")
          .map((type) => (
          <option key={type.value} value={type.value}>
            {type.label}
          </option>
        ))}
      </select>
    </div>

    {eventType && (
      <div className="border-t pt-6 space-y-6">
        <h3 className="text-lg font-bold text-gray-800">Event Details</h3>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Number of Guests 
            </label>
            <input
              type="number"
              value={numGuests}
              onChange={(e) => setNumGuests(e.target.value)}
              placeholder="e.g., 150"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Total Budget (LKR) 
            </label>
            <input
              type="number"
              value={totalBudget}
              onChange={(e) => setTotalBudget(e.target.value)}
              placeholder="e.g., 500000"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400"
            />
          </div>
        </div>
      </div>
    )}
  </div>
);

export default EventForm;

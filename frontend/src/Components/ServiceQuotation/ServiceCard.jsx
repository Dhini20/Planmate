import React from "react";

const ServiceCard = ({ result }) => (
  <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
    <img
      src={result.image}
      alt={result.name}
      className="w-full h-48 object-cover"
    />
    <div className="p-6">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-bold text-gray-800">{result.name}</h3>
        <span className="px-3 py-1 bg-indigo-100 text-indigo-600 text-xs font-bold rounded-full">
          {result.category}
        </span>
      </div>
      <p className="text-sm text-gray-600 mb-2">📍 {result.location}</p>
      <p className="text-lg font-bold text-indigo-600 mb-2">{result.price}</p>
      <div className="flex items-center mb-3">
        <span className="text-yellow-500 mr-1">⭐</span>
        <span className="text-sm font-semibold">{result.rating}</span>
      </div>
      {result.capacity && <p className="text-sm text-gray-600 mb-2">👥 {result.capacity}</p>}
      {result.specialty && <p className="text-sm text-gray-600 mb-2">🍽️ {result.specialty}</p>}
      {result.style && <p className="text-sm text-gray-600 mb-2">🎨 {result.style}</p>}
      {result.package && <p className="text-sm text-gray-600 mb-2">📦 {result.package}</p>}

      <div className="flex gap-2 mt-4">
        <button className="flex-1 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition">
          View Details
        </button>
        <button className="flex-1 py-2 border-2 border-indigo-600 text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition">
          Book Now
        </button>
      </div>
    </div>
  </div>
);

export default ServiceCard;

import React from "react";
import ServiceCard from "./ServiceCard";

const SearchResults = ({ searchResults }) => (
  <div className="bg-white rounded-2xl shadow-xl p-8">
    <h2 className="text-2xl font-bold text-gray-800 mb-6">Event Results</h2>

    {searchResults.length > 0 ? (
      <div className="grid md:grid-cols-2 gap-6">
        {searchResults.map((result) => (
          <ServiceCard key={result.id} result={result} />
        ))}
      </div>
    ) : (
      <div className="text-center py-12 text-gray-500">
        <p>No results found. Please allocate budget to at least one category.</p>
      </div>
    )}
  </div>
);

export default SearchResults;

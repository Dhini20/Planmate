import React from "react";
import BudgetSummary from "./BudgetSummary";

const BudgetBreakdown = ({
  totalBudget,
  budgetBreakdown,
  handleBudgetChange,
  totalAllocated,
  remaining,
}) => (
  <div className="bg-black-50 p-6 rounded-lg mt-6">
    <h4 className="text-md font-bold text-gray-800 mb-4">
      Budget Allocation by Service
    </h4>

    <div className="grid md:grid-cols-2 gap-4">
      {Object.keys(budgetBreakdown).map((service) => (
        <div key={service}>
          <label className="block text-sm font-semibold text-gray-700 mb-2 capitalize">
            {service} Budget (LKR)
          </label>
          <input
            type="number"
            value={budgetBreakdown[service]}
            onChange={(e) => handleBudgetChange(service, e.target.value)}
            placeholder={`e.g., ${service === "venues" ? "150000" : "50000"}`}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400"
          />
        </div>
      ))}
    </div>

    {totalBudget && (
      <BudgetSummary
        totalBudget={totalBudget}
        totalAllocated={totalAllocated}
        remaining={remaining}
      />
    )}
  </div>
);

export default BudgetBreakdown;

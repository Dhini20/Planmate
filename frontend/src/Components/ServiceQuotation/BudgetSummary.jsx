import React from "react";

const BudgetSummary = ({ totalBudget, totalAllocated, remaining }) => (
  <div className="mt-4 p-4 bg-white rounded-lg">
    <div className="flex justify-between text-sm mb-2">
      <span className="font-semibold">Total Budget:</span>
      <span className="font-bold">
        LKR {parseFloat(totalBudget).toLocaleString()}
      </span>
    </div>
    <div className="flex justify-between text-sm mb-2">
      <span className="font-semibold">Allocated:</span>
      <span
        className={
          totalAllocated > parseFloat(totalBudget)
            ? "text-red-600 font-bold"
            : "font-bold"
        }
      >
        LKR {totalAllocated.toLocaleString()}
      </span>
    </div>
    <div className="flex justify-between text-sm border-t pt-2">
      <span className="font-semibold">Remaining:</span>
      <span
        className={
          remaining < 0
            ? "text-red-600 font-bold"
            : "text-green-600 font-bold"
        }
      >
        LKR {remaining.toLocaleString()}
      </span>
    </div>
  </div>
);

export default BudgetSummary;

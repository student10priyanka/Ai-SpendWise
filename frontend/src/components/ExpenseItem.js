import React from "react";

export default function ExpenseItem({ expense, onDelete }) {
  const dateStr = new Date(expense.date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });

  return (
    <div className="ledger-row">
      <div className="ledger-date">{dateStr}</div>
      <div className="ledger-desc">{expense.description}</div>
      <div className="category-tag">{expense.category}</div>
      <div className="ledger-amount">{Number(expense.amount).toFixed(2)}</div>
      <button className="icon-btn" title="Delete" onClick={() => onDelete(expense._id)}>
        ✕
      </button>
    </div>
  );
}

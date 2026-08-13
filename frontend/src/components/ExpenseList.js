import React from "react";
import ExpenseItem from "./ExpenseItem";

export default function ExpenseList({ expenses, onDelete }) {
  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <div className="headline">No expenses yet</div>
        <p>Add your first one above — SpendWise will suggest a category for it automatically.</p>
      </div>
    );
  }

  return (
    <div className="ledger">
      {expenses.map((exp) => (
        <ExpenseItem key={exp._id} expense={exp} onDelete={onDelete} />
      ))}
    </div>
  );
}

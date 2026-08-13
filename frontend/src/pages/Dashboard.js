import React, { useEffect, useState } from "react";
import api from "../api/axios";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [month, setMonth] = useState(currentMonth());
  const [loading, setLoading] = useState(true);

  async function loadData(selectedMonth) {
    setLoading(true);
    try {
      const [expRes, summaryRes] = await Promise.all([
        api.get("/expenses", { params: { month: selectedMonth } }),
        api.get("/reports/summary", { params: { month: selectedMonth } }),
      ]);
      setExpenses(expRes.data);
      setSummary(summaryRes.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(month);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  function handleAdded(expense) {
    if (expense.date.slice(0, 7) === month) {
      setExpenses((prev) => [expense, ...prev]);
    }
    loadData(month);
  }

  async function handleDelete(id) {
    await api.delete(`/expenses/${id}`);
    setExpenses((prev) => prev.filter((e) => e._id !== id));
    loadData(month);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Your expenses</h1>
          <p>Add what you spent — SpendWise sorts it into a category for you.</p>
        </div>
        <div className="month-picker">
          <label style={{ fontSize: 13, color: "var(--ink-soft)" }}>Month</label>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </div>

      {summary && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">Spent this month</div>
            <div className="stat-value">{summary.total.toFixed(2)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Number of expenses</div>
            <div className="stat-value">{summary.count}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Average expense</div>
            <div className="stat-value">{summary.avgExpense.toFixed(2)}</div>
          </div>
          {summary.budget > 0 && (
            <div className="stat-card">
              <div className="stat-label">Budget remaining</div>
              <div className={`stat-value ${summary.remaining < 0 ? "negative" : "positive"}`}>
                {summary.remaining.toFixed(2)}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-title">Add an expense</div>
        <ExpenseForm onAdded={handleAdded} />
      </div>

      <div className="card">
        <div className="card-title">This month's ledger</div>
        {loading ? (
          <p className="loading-text">Loading your expenses…</p>
        ) : (
          <ExpenseList expenses={expenses} onDelete={handleDelete} />
        )}
      </div>
    </div>
  );
}

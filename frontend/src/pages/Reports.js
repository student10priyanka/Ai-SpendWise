import React, { useEffect, useState } from "react";
import api from "../api/axios";
import CategoryChart from "../components/CategoryChart";
import MonthlyTrendChart from "../components/MonthlyTrendChart";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export default function Reports() {
  const [month, setMonth] = useState(currentMonth());
  const [byCategory, setByCategory] = useState([]);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [catRes, trendRes] = await Promise.all([
          api.get("/reports/by-category", { params: { month } }),
          api.get("/reports/monthly-trend", { params: { months: 6 } }),
        ]);
        setByCategory(catRes.data);
        setTrend(trendRes.data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [month]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reports</h1>
          <p>See where your money actually goes, at a glance.</p>
        </div>
        <div className="month-picker">
          <label style={{ fontSize: 13, color: "var(--ink-soft)" }}>Month</label>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-title">Spending by category</div>
          {loading ? <p className="loading-text">Loading…</p> : <CategoryChart data={byCategory} />}
        </div>
        <div className="card">
          <div className="card-title">Last 6 months</div>
          {loading ? <p className="loading-text">Loading…</p> : <MonthlyTrendChart data={trend} />}
        </div>
      </div>
    </div>
  );
}

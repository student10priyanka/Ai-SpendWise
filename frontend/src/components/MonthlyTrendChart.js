import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function MonthlyTrendChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="loading-text">Not enough history yet to show a trend.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid stroke="#E4E1D8" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12, fontFamily: "Inter, sans-serif" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fontFamily: "Inter, sans-serif" }} axisLine={false} tickLine={false} />
        <Tooltip formatter={(value) => value.toFixed(2)} />
        <Bar dataKey="total" fill="#12564D" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

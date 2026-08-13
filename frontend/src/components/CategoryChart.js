import React from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#12564D", "#B8912B", "#C1483B", "#3E8A5C", "#5B6960", "#8A6BAE", "#3B7EA1", "#B0653E", "#5F7A6B", "#9C7A2A", "#6E4A3F"];

export default function CategoryChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="loading-text">No spending recorded for this month yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="total"
          nameKey="category"
          cx="50%"
          cy="50%"
          outerRadius={95}
          innerRadius={55}
          paddingAngle={2}
        >
          {data.map((entry, index) => (
            <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => value.toFixed(2)} />
        <Legend
          layout="vertical"
          align="right"
          verticalAlign="middle"
          wrapperStyle={{ fontSize: 12.5, fontFamily: "Inter, sans-serif" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

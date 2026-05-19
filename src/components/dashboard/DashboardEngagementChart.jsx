import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Activity } from "lucide-react";

export default function DashboardEngagementChart({
  engagementData = [],
  insightText = "",
}) {
  return (
    <div
      className="card"
      style={{ height: "400px", display: "flex", flexDirection: "column" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "1rem",
        }}
      >
        <h3>Engagement Funnel</h3>
        <Activity size={20} className="text-muted" />
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={engagementData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(255,255,255,0.1)"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              stroke="var(--text-muted)"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              stroke="var(--text-muted)"
            />
            <Tooltip
              contentStyle={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
              }}
              itemStyle={{ color: "var(--text)" }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="views"
              stroke="var(--text-muted)"
              strokeWidth={2}
              dot={{ r: 2 }}
              name="Views"
            />
            <Line
              type="monotone"
              dataKey="claims"
              stroke="var(--primary)"
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Claims"
            />
            <Line
              type="monotone"
              dataKey="redemptions"
              stroke="var(--success)"
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Sales"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div
        style={{
          marginTop: "1rem",
          padding: "0.75rem",
          background: "rgba(139, 92, 246, 0.1)",
          borderRadius: "8px",
          borderLeft: "3px solid var(--primary)",
          fontSize: "0.875rem",
        }}
      >
        <span className="text-muted">✨ Insight: </span>
        <span style={{ color: "var(--text)", fontWeight: 500 }}>
          {insightText || "Gathering funnel data..."}
        </span>
      </div>
    </div>
  );
}

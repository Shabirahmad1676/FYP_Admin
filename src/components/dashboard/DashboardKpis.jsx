import React from "react";
import StatCard from "../kpis/StatCard";
import { TrendingUp } from "lucide-react";

export default function DashboardKpis({ metrics = {} }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: "1.5rem",
        marginBottom: "2rem",
      }}
    >
      <StatCard
        title="Campaign ROI"
        value={`${metrics.conversionRate}%`}
        icon={<TrendingUp size={24} color="var(--success)" />}
        trend="Global Conversion"
        tooltip="Percentage of Views that turned into actual Store Redemptions."
      />
    </div>
  );
}

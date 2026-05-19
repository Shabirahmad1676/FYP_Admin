import React, { useState } from "react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp } from "lucide-react";
import useDashboardData from "../hooks/useDashboardData";
import useDashboardMetrics from "../hooks/useDashboardMetrics";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardKpis from "../components/dashboard/DashboardKpis";
import DashboardEngagementChart from "../components/dashboard/DashboardEngagementChart";

export default function Dashboard() {
  const {
    loading,
    allData = { billboards: [], analytics: [], merchantOffers: [] },
    businesses = [],
  } = useDashboardData();
  const [selectedBusiness, setSelectedBusiness] = useState("All Businesses");

  const { metrics, engagementData, interestData, insightText } =
    useDashboardMetrics(allData, selectedBusiness);

  const COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div className="container">
      <DashboardHeader
        loading={loading}
        businesses={businesses}
        selectedBusiness={selectedBusiness}
        setSelectedBusiness={setSelectedBusiness}
      />

      <DashboardKpis metrics={metrics} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))",
          gap: "1.5rem",
        }}
      >
        <DashboardEngagementChart
          engagementData={engagementData}
          insightText={insightText}
        />

        <div className="card" style={{ height: "400px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "1.5rem",
            }}
          >
            <h3>Audience Interests</h3>
            <div className="text-muted text-sm">Personalization Filter</div>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={interestData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {interestData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Legend verticalAlign="middle" align="right" layout="vertical" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

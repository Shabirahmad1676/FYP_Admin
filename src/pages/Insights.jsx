import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Eye, MousePointer2, TrendingUp, Activity } from "lucide-react";
import { supabase } from "../lib/supabase";

// Modern color palette
const COLORS = {
  primary: "#8b5cf6", // Purple
  success: "#10b981", // Green
  accent: "#ec4899", // Pink
  warning: "#f59e0b", // Orange
};

const PIE_COLORS = [COLORS.primary, COLORS.accent, COLORS.success];

export default function Insights() {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    views: 0,
    clicks: 0,
    ctr: 0,
    quality_views: 0,
  });
  const [dailyData, setDailyData] = useState([]);
  const [engagementData, setEngagementData] = useState([]);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: userBillboards } = await supabase
        .from("billboards")
        .select("id")
        .eq("owner_id", user.id);

      const billboardIds = userBillboards?.map((b) => b.id) || [];

      const { data, error } = await supabase
        .from("analytics_events")
        .select("event_type, created_at")
        .in("billboard_id", billboardIds)
        .gte(
          "created_at",
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        );

      if (error) throw error;

      if (data) {
        const views = data.filter((e) =>
          ["view", "map_view", "proximity"].includes(e.event_type),
        ).length;
        const qualityViews = data.filter(
          (e) => e.event_type === "ar_view_3s",
        ).length;
        const clicks = data.filter((e) =>
          ["click", "tap", "save"].includes(e.event_type),
        ).length;
        const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : 0;

        setStats({ views, clicks, ctr, quality_views: qualityViews });

        setEngagementData([
          { name: "Impressions", value: views },
          { name: "Quality Gaze (3s)", value: qualityViews },
          { name: "Direct Clicks", value: clicks },
        ]);

        const last7Days = [...Array(7)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return {
            date: d.toISOString().split("T")[0],
            name: d.toLocaleDateString("en-US", { weekday: "short" }),
            views: 0,
            clicks: 0,
          };
        });

        data.forEach((e) => {
          const date = e.created_at.split("T")[0];
          const dayStat = last7Days.find((d) => d.date === date);
          if (dayStat) {
            if (["view", "map_view", "proximity"].includes(e.event_type))
              dayStat.views++;
            if (["click", "tap", "save"].includes(e.event_type))
              dayStat.clicks++;
          }
        });

        setDailyData(last7Days);
      }
    } catch (err) {
      console.error("Error fetching analytics:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Configuration for the stat cards to keep JSX clean (DRY principle)
  const statCards = [
    {
      title: "Total Views (30d)",
      value: stats.views,
      icon: Eye,
      color: COLORS.primary,
      bgClass: "bg-purple-100 dark:bg-purple-900/30",
      textClass: "text-purple-600 dark:text-purple-400",
    },
    {
      title: "Total Clicks (30d)",
      value: stats.clicks,
      icon: MousePointer2,
      color: COLORS.success,
      bgClass: "bg-emerald-100 dark:bg-emerald-900/30",
      textClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Quality Views (3s Gaze)",
      value: stats.quality_views,
      icon: TrendingUp,
      color: COLORS.accent,
      bgClass: "bg-pink-100 dark:bg-pink-900/30",
      textClass: "text-pink-600 dark:text-pink-400",
      highlight: true,
    },
    {
      title: "Click-Through Rate",
      value: `${stats.ctr}%`,
      icon: Activity,
      color: COLORS.warning,
      bgClass: "bg-orange-100 dark:bg-orange-900/30",
      textClass: "text-orange-600 dark:text-orange-400",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 font-sans">
      {/* Header section */}
      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-white-900 dark:text-white">
          Insights
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
          Billboard Performance & Engagement
        </p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className={`flex items-center justify-between p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border transition-all hover:shadow-md ${
              stat.highlight
                ? "border-pink-200 dark:border-pink-900/50"
                : "border-gray-100 dark:border-gray-700"
            }`}
          >
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {stat.title}
              </p>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </h2>
            </div>
            <div className={`p-4 rounded-full ${stat.bgClass}`}>
              <stat.icon className={`w-6 h-6 ${stat.textClass}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area Chart - Daily Activity */}
        <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Daily Activity (Last 7 Days)
          </h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dailyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={COLORS.primary}
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor={COLORS.primary}
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={COLORS.success}
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor={COLORS.success}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                />
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke={COLORS.primary}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorViews)"
                />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  stroke={COLORS.success}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorClicks)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart - Engagement Split */}
        <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Engagement Split
          </h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={engagementData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {engagementData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: "14px", paddingTop: "20px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

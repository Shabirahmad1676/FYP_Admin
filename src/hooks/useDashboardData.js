import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function useDashboardData() {
  const [loading, setLoading] = useState(true);
  const [allData, setAllData] = useState({
    billboards: [],
    analytics: [],
    merchantOffers: [],
  });
  const [businesses, setBusinesses] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: billboards, error: bbError } = await supabase
        .from("billboards")
        .select("id, category, campaigns(business_name, is_active)")
        .eq("owner_id", user.id);
      if (bbError)
        console.error(
          "❌ Supabase Error fetching billboards:",
          bbError.message,
        );

      const billboardIds = billboards?.map((b) => b.id) || [];

      const bizNames = [
        ...new Set(
          (
            billboards?.flatMap((b) => {
              if (!b.campaigns) return [];
              if (Array.isArray(b.campaigns))
                return b.campaigns.map((c) => c.business_name);
              return [b.campaigns.business_name];
            }) || []
          ).filter(Boolean),
        ),
      ];

      setBusinesses(["All Businesses", ...bizNames.sort()]);

      const { data: merchantOffers, error: offerError } = await supabase
        .from("saved_offers")
        .select("id, is_redeemed, created_at, billboard_id")
        .in(
          "billboard_id",
          billboardIds.length > 0
            ? billboardIds
            : ["00000000-0000-0000-0000-000000000000"],
        );
      if (offerError)
        console.error("❌ Supabase Error fetching offers:", offerError.message);

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      thirtyDaysAgo.setUTCHours(0, 0, 0, 0);
      const filterDate = thirtyDaysAgo.toISOString();
      const { data: analytics, error: analyticsError } = await supabase
        .from("analytics_events")
        .select("event_type, created_at, billboard_id")
        .in(
          "billboard_id",
          billboardIds.length > 0
            ? billboardIds
            : ["00000000-0000-0000-0000-000000000000"],
        )
        .gte("created_at", filterDate);
      if (analyticsError)
        console.error(
          "❌ Supabase Error fetching analytics:",
          analyticsError.message,
        );

      setAllData({
        billboards: billboards || [],
        analytics: analytics || [],
        merchantOffers: merchantOffers || [],
      });
    } catch (error) {
      console.error("❌ Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return { loading, allData, businesses, refetch: fetchDashboardData };
}

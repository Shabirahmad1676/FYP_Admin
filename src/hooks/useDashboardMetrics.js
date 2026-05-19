import { useMemo } from "react";

export default function useDashboardMetrics(allData, selectedBusiness) {
  return useMemo(() => {
    const {
      billboards = [],
      analytics = [],
      merchantOffers = [],
    } = allData || {};

    const filteredBillboards =
      selectedBusiness === "All Businesses"
        ? billboards
        : billboards.filter((b) => {
            if (!b.campaigns) return false;
            if (Array.isArray(b.campaigns))
              return b.campaigns.some(
                (c) => c.business_name === selectedBusiness,
              );
            return b.campaigns.business_name === selectedBusiness;
          });

    const filteredBillboardIds = filteredBillboards.map((b) => b.id);
    const filteredAnalytics = (analytics || []).filter((e) =>
      filteredBillboardIds.includes(e.billboard_id),
    );
    const filteredOffers = (merchantOffers || []).filter((o) =>
      filteredBillboardIds.includes(o.billboard_id),
    );

    const claims = filteredOffers.length;
    const redemptions = filteredOffers.filter((o) => o.is_redeemed).length;
    const totalViews = filteredAnalytics.filter((e) =>
      ["view", "map_view", "proximity", "ar_view_3s"].includes(e.event_type),
    ).length;

    const activeCount = filteredBillboards.filter((b) => {
      if (Array.isArray(b.campaigns))
        return b.campaigns.some((c) => c.is_active);
      return b.campaigns?.is_active;
    }).length;

    const conversion = totalViews > 0 ? (redemptions / totalViews) * 100 : 0;

    const metrics = {
      totalViews,
      totalClaims: claims,
      totalRedemptions: redemptions,
      conversionRate: conversion.toFixed(1),
      activeCampaigns: activeCount,
    };

    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split("T")[0];
      return {
        name: d.toLocaleDateString("en-US", { weekday: "short" }),
        date: dateStr,
        views: 0,
        claims: 0,
        redemptions: 0,
      };
    });

    filteredAnalytics.forEach((e) => {
      if (!e.created_at) return;
      const date = e.created_at.split("T")[0];
      const day = last7Days.find((d) => d.date === date);
      if (
        day &&
        ["view", "map_view", "proximity", "ar_view_3s"].includes(e.event_type)
      )
        day.views++;
    });

    filteredOffers.forEach((o) => {
      if (!o.created_at) return;
      const date = o.created_at.split("T")[0];
      const day = last7Days.find((d) => d.date === date);
      if (day) {
        day.claims++;
        if (o.is_redeemed) day.redemptions++;
      }
    });

    const interestCategories = {};
    filteredBillboards.forEach((b) => {
      if (b.category)
        interestCategories[b.category] =
          (interestCategories[b.category] || 0) + 1;
    });

    const interestData = Object.keys(interestCategories).map((key) => ({
      name: key,
      value: interestCategories[key],
    }));

    const insightText =
      totalViews > 0
        ? `Your billboards have reached ${totalViews} users in the last 30 days with a ${conversion.toFixed(1)}% sales conversion.`
        : "Interactive map views will appear here as users discover your billboards.";

    return { metrics, engagementData: last7Days, interestData, insightText };
  }, [allData, selectedBusiness]);
}

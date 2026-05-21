import React from "react";
import { Filter } from "lucide-react";

export default function DashboardHeader({
  loading,
  businesses = [],
  selectedBusiness,
  setSelectedBusiness,
}) {
  return (
    <header
      style={{
        marginBottom: "2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
      }}
    >
      <div>
        <h1 style={{ textShadow: "0 0 20px rgba(139, 92, 246, 0.3)" }}>
          Overview
        </h1>
        <p className="text-muted">Real-time AR performance metrics</p>
      </div>

      {!loading && businesses && businesses.length > 0 && (
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.5rem 1rem",
            background: "rgba(255,255,255,0.05)",
            borderRadius: "12px",
            border: "1px solid var(--border)",
          }}
        >
          <Filter size={16} className="text-muted" />
          <select
            value={selectedBusiness}
            onChange={(e) => setSelectedBusiness(e.target.value)}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text)",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
              outline: "none",
              paddingRight: "0.5rem",
            }}
          >
            {businesses.map((biz) => (
              <option
                key={biz}
                value={biz}
                style={{ background: "#1e293b", color: "#fff" }}
              >
                {biz}
              </option>
            ))}
          </select>
        </div>
      )}
    </header>
  );
}

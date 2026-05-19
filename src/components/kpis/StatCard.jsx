import { useState } from "react";
import { Info } from "lucide-react";

export default function StatCard({ title, value, icon, trend, tooltip }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div
      className="card"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <p className="text-muted text-sm" style={{ fontWeight: 500 }}>
              {title}
            </p>
            {tooltip && (
              <div
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Info size={14} className="text-muted" />
              </div>
            )}
          </div>
          <h2 style={{ fontSize: "2rem", marginTop: "0.25rem" }}>{value}</h2>
        </div>
        <div
          style={{
            padding: "0.75rem",
            background: "rgba(255,255,255,0.05)",
            borderRadius: "12px",
          }}
        >
          {icon}
        </div>
      </div>

      {/* Tooltip Popup */}
      {showTooltip && (
        <div
          style={{
            position: "absolute",
            top: "-10px",
            left: "50%",
            transform: "translate(-50%, -100%)",
            background: "#334155",
            color: "#fff",
            padding: "0.5rem 0.75rem",
            borderRadius: "6px",
            fontSize: "0.75rem",
            width: "180px",
            zIndex: 10,
            boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
            pointerEvents: "none",
          }}
        >
          {tooltip}
          <div
            style={{
              position: "absolute",
              bottom: "-4px",
              left: "50%",
              transform: "translateX(-50%) rotate(45deg)",
              width: "8px",
              height: "8px",
              background: "#334155",
            }}
          ></div>
        </div>
      )}

      <div className="text-sm" style={{ color: "var(--text-muted)" }}>
        {trend}
      </div>
    </div>
  );
}

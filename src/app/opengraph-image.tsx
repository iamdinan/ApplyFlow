import { ImageResponse } from "next/og";

// Preview image for shared links, rendered to PNG at build time. The mark is the
// same as LogoMark (components/layout/logo.tsx).
export const alt = "ApplyFlow: your whole job search, on one clear board";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COLUMNS = [
  { label: "Applied", color: "#93c5fd", cards: ["Frontend Engineer", "Data Analyst"] },
  { label: "Interviewing", color: "#c4b5fd", cards: ["Product Designer"] },
  { label: "Offer", color: "#86efac", cards: ["Backend Intern"] },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px 0",
          color: "#ffffff",
          backgroundImage: "linear-gradient(135deg, #5450e4, #2f2c80)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 40 }}>
          <svg width="60" height="60" viewBox="0 0 32 32" style={{ marginRight: 18 }}>
            <rect width="32" height="32" rx="8" fill="#ffffff" />
            <rect x="7" y="7" width="8" height="18" rx="2" fill="#5450e4" opacity="0.45" />
            <rect x="17" y="7" width="8" height="11" rx="2" fill="#5450e4" />
            <path
              d="M18.8 22.6l1.9 1.9 3.6-3.8"
              fill="none"
              stroke="#5450e4"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          ApplyFlow
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.1, letterSpacing: "-0.03em" }}>
            Your whole job search,
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.1, letterSpacing: "-0.03em", color: "#bec3ff" }}>
            on one clear board.
          </div>
          <div style={{ fontSize: 30, marginTop: 22, color: "#dfe2ff" }}>
            Job and internship application tracker
          </div>
        </div>

        <div style={{ display: "flex", gap: 24 }}>
          {COLUMNS.map((column) => (
            <div
              key={column.label}
              style={{
                flex: 1,
                height: 176,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                padding: 20,
                overflow: "hidden",
                borderRadius: "16px 16px 0 0",
                backgroundColor: "rgba(255, 255, 255, 0.12)",
              }}
            >
              <div style={{ display: "flex", flexShrink: 0, alignItems: "center", fontSize: 22 }}>
                <div
                  style={{
                    width: 12,
                    height: 12,
                    marginRight: 10,
                    borderRadius: 6,
                    backgroundColor: column.color,
                  }}
                />
                {column.label}
              </div>
              {column.cards.map((role) => (
                <div
                  key={role}
                  style={{
                    display: "flex",
                    flexShrink: 0,
                    padding: "12px 16px",
                    borderRadius: 10,
                    fontSize: 22,
                    color: "#1e293b",
                    backgroundColor: "#ffffff",
                  }}
                >
                  {role}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}

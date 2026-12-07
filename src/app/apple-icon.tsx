import { ImageResponse } from "next/og";

// iOS home-screen icon. Same mark as LogoMark (components/layout/logo.tsx), rendered to PNG at
// build time. Square corners: iOS applies its own rounded mask.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const BRAND = "#5450e4";
const FG = "#ffffff";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width={size.width} height={size.height} viewBox="0 0 32 32">
        <rect width="32" height="32" fill={BRAND} />
        <rect x="7" y="7" width="8" height="18" rx="2" fill={FG} opacity="0.45" />
        <rect x="17" y="7" width="8" height="11" rx="2" fill={FG} />
        <path
          d="M18.8 22.6l1.9 1.9 3.6-3.8"
          fill="none"
          stroke={FG}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    { ...size },
  );
}

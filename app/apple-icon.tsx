import { ImageResponse } from "next/og";
import { BRAND_ICON_SVG } from "@/components/og/brand-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon (iOS), drawn from the app icon. */
export default function AppleIcon() {
  const src = `data:image/svg+xml;base64,${Buffer.from(BRAND_ICON_SVG).toString("base64")}`;
  return new ImageResponse(<img src={src} alt="" width={size.width} height={size.height} />, size);
}

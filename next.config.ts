import type { NextConfig } from "next";

// Exportação estática: o site vira HTML/CSS/JS puros, hospedável em qualquer lugar.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;

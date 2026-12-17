import type { MetadataRoute } from "next";

// Phones use this when someone saves the site to their home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vibecoderzz",
    short_name: "Vibecoderzz",
    description: "Websites, business software, apps and AI.",
    start_url: "/",
    display: "browser",
    background_color: "#ffdf3c",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cloudbreak",
    short_name: "Cloudbreak",
    start_url: "/home",
    scope: "/",
    display: "standalone",
    background_color: "#f5f7fc",
    theme_color: "#7cc8f8",
    icons: [192, 512].map((size) => ({
      src: `/icons/cloudbreak-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}

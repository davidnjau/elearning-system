export function featureHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · CENTOP ACADEMY` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · CENTOP ACADEMY` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export function appPageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Ravi Eversilver Mart` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Ravi Eversilver Mart` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

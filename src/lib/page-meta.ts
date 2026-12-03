interface MetaTag {
  title?: string;
  name?: string;
  property?: string;
  content?: string;
}

export function pageMeta(title: string, description: string): Array<MetaTag> {
  const fullTitle = `${title} · NT-IPMS`;
  return [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ];
}

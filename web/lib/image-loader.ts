// Used only for the static copy on Netlify (see scripts/demo): photos are resized by Netlify's image service.
export default function netlifyLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  const path = src.replace(/^https?:\/\/[^/]+/, "");
  return `/.netlify/images?url=${encodeURIComponent(path)}&w=${width}&q=${quality ?? 75}`;
}

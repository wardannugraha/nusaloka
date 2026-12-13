export const POST_CATEGORIES = [
  "All",
  "Tech",
  "Law",
  "Culture",
  "Campus Life",
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number];

export const SUPPORTED_LANGUAGES = [
  { code: "EN", name: "English" },
  { code: "ID", name: "Indonesian" },
  { code: "JP", name: "Japanese" },
  { code: "DE", name: "German" },
  { code: "KR", name: "Korean" },
  { code: "AR", name: "Arabic" },
  { code: "PT", name: "Portuguese" },
  { code: "ES", name: "Spanish" },
] as const;

export function getLanguageCode(languageName: string): string {
  const found = SUPPORTED_LANGUAGES.find(
    (l) => l.name.toLowerCase() === languageName.toLowerCase()
  );
  if (found) return found.code;
  return languageName.slice(0, 2).toUpperCase();
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

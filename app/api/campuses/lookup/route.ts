import { NextResponse } from "next/server";

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state?: string;
    country?: string;
    country_code?: string;
    university?: string;
    amenity?: string;
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(
      query
    )}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "NusaLoka-HackDay/1.0 (student-campus-globe)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ results: [] });
    }

    const data = (await res.json()) as NominatimResult[];
    const results = data.map((item) => {
      const addr = item.address || {};
      const city =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.county ||
        addr.state ||
        "Campus";
      const country = addr.country || "Global";
      const countryCode = (addr.country_code || "GL").toUpperCase();
      const label =
        item.name ||
        addr.university ||
        addr.amenity ||
        item.display_name.split(",")[0];

      return {
        name: label.trim(),
        displayName: item.display_name,
        city,
        country,
        countryCode,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
      };
    });

    return NextResponse.json({ results });
  } catch (err) {
    console.error("Nominatim lookup failed:", err);
    return NextResponse.json({ results: [] });
  }
}

import { NextResponse, type NextRequest } from "next/server";
import { allowRequest, clientIp } from "@/lib/rate-limit";

/**
 * Address suggestions for the sign-up form (Google Places Autocomplete, Canada only).
 * The key stays on the server. We return the suggestion text only and never call Place Details,
 * so each lookup is a single low-cost Autocomplete request. A small per-IP limit keeps a
 * stranger from running up the bill. Never cached.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 80;

interface PlacesResponse {
  suggestions?: { placePrediction?: { text?: { text?: string } } }[];
}

export async function GET(req: NextRequest) {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 120);
  const token = (req.nextUrl.searchParams.get("session") ?? "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 36);
  if (!key || q.length < 4) return NextResponse.json({ suggestions: [] });

  if (!allowRequest(`places:${clientIp(req.headers)}`, MAX_PER_WINDOW, WINDOW_MS)) {
    return NextResponse.json({ suggestions: [] }, { status: 429 });
  }

  try {
    const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "suggestions.placePrediction.text.text",
      },
      body: JSON.stringify({
        input: q,
        includedRegionCodes: ["ca"],
        languageCode: "en-CA",
        ...(token ? { sessionToken: token } : {}),
      }),
      cache: "no-store",
    });
    if (!res.ok) return NextResponse.json({ suggestions: [] });
    const data = (await res.json()) as PlacesResponse;
    const suggestions = (data.suggestions ?? [])
      .map((s) => s.placePrediction?.text?.text ?? "")
      .filter(Boolean)
      .slice(0, 5);
    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}

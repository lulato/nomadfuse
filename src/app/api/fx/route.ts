import { fetchFxRates } from "@/lib/fx/api";

// Powers the in-page "Refresh" control. Route Handlers aren't cached by
// default; we also bypass the fetch cache for a genuinely live read.
export async function GET() {
  try {
    const data = await fetchFxRates({ noStore: true });
    return Response.json(data);
  } catch {
    return Response.json(
      { error: "Failed to load exchange rates." },
      { status: 502 },
    );
  }
}

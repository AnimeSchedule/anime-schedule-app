import { NextResponse } from "next/server";
import { fetchArchive } from "../../../lib/api";

// Always run fresh so the client can poll for progressive enrichment.
export const dynamic = "force-dynamic";

export async function GET() {
  const data = await fetchArchive({ noStore: true });
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}

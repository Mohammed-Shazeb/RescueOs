import { readState } from "../../../lib/persistence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await readState("health");
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "storage-unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

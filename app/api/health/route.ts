import { readState } from "../../../lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  try {
    readState("health");
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "storage-unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

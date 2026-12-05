import { NextResponse, type NextRequest } from "next/server";
import { adminAccess, consolePath } from "@/src/lib/auth/adminServer";

export async function GET(request: NextRequest, context: { params: Promise<{ page?: string[] }> }) {
  const status = await adminAccess(request.cookies.get("fw_session")?.value);
  const headers = { "Cache-Control": "private, no-store" };
  if (status === 401) return NextResponse.redirect(new URL("/login", request.url), { headers });
  if (status !== 204) return new Response(null, { status: status === 403 ? 403 : 503, headers });
  const { page = [] } = await context.params;
  if (page.length && (page.length !== 1 || !["risk","results","users","agents","transfer-settings"].includes(page[0])))
    return new Response(null, { status: 404, headers });
  return NextResponse.redirect(new URL([consolePath, ...page].join("/"), request.url), { headers });
}

import { NextResponse, type NextRequest } from "next/server";
import { adminAccess } from "@/src/lib/auth/adminServer";

export async function proxy(request: NextRequest) {
  const status = await adminAccess(request.cookies.get("fw_session")?.value);
  if (status === 401) return NextResponse.redirect(new URL("/login", request.url));
  if (status !== 204) return new NextResponse(null, { status: status === 403 ? 403 : 503 });
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
export const config = { matcher: "/secure-console-20d252a0d8732af3ef3d7c2a62c588fb/:path*" };

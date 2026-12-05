import "server-only";


export const consolePath = "/secure-console-20d252a0d8732af3ef3d7c2a62c588fb";

export async function adminAccess(token: string | undefined) {

  if (!token) return 401;
  const origin = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!origin) return 503;
  try {
    const response = await fetch(new URL("/api/admin/access", origin), {
      headers: { Authorization: "Bearer " + token }, cache: "no-store", redirect: "error",
    });
    return response.status;
  } catch {
    return 503;
  }
}

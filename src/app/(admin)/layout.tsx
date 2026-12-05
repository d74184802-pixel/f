import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { adminAccess } from "@/src/lib/auth/adminServer";
import { AdminAuthGuard } from "@/src/components/auth/AdminAuthGuard";

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const status = await adminAccess((await cookies()).get("fw_session")?.value);
  if (status === 401) redirect("/login");
  if (status !== 204) notFound();
  return <AdminAuthGuard><div className="page-entrance min-h-dvh bg-slate-950 text-white">{children}</div></AdminAuthGuard>;
}

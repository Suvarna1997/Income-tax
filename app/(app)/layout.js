import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getAuthUser } from "@/lib/auth";

export default function AppLayout({ children }) {
  const user = getAuthUser();
  if (!user) redirect("/login");
  return <AppShell user={user}>{children}</AppShell>;
}

import "server-only";

import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/session";

/**
 * Guard for admin server components. Reads the cookie, verifies the token and
 * re-checks the live user record so role changes take effect immediately.
 */
export async function requireAdmin() {
  const user = await getServerSessionUser();

  if (!user || user.role !== "admin") {
    if (!user) redirect("/login?next=/admin");
    redirect("/account");
  }

  return user;
}

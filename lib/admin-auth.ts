import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken } from "@/lib/auth";

export async function requireAdmin() {
  const token = (await cookies()).get("auth_token")?.value;
  const user = token ? verifyToken(token) : null;

  if (!user || user.role !== "admin") {
    redirect("/login");
  }

  return user;
}

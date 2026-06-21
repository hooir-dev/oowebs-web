import 'server-only';

import { getAuth } from "@/lib/auth";
import { isAdminUserRole, isSuperAdminUserRole } from "@/lib/auth/permissions";
import { headers } from "next/headers";
import { redirect } from 'next/navigation';

export const getSession = async () => {
  const auth = getAuth();  // Use getAuth() for Cloudflare Workers compatibility
  const session = await auth.api.getSession({ headers: await headers() });
  return session;
};

export const isAdmin = async (): Promise<boolean> => {
  const session = await getSession()
  const user = session?.user;
  if (!user) {
    redirect('/login');
  }

  return isAdminUserRole((user as { role?: string }).role);
}

export const isSuperAdmin = async (): Promise<boolean> => {
  const session = await getSession()
  const user = session?.user;
  if (!user) {
    redirect('/login');
  }

  return isSuperAdminUserRole((user as { role?: string }).role);
}

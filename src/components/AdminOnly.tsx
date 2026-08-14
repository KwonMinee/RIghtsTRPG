"use client";

import { useAdmin } from "@/lib/useAdmin";

export default function AdminOnly({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAdmin();
  if (loading || !isAdmin) return null;
  return <>{children}</>;
}

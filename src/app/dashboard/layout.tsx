import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {},
    },
  });

  // Check auth - in server components we need cookies, but for MVP we'll handle client-side
  return <div>{children}</div>;
}

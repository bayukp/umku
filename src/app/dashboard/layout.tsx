import type { ReactNode } from "react";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Auth check is done client-side in the page component
  return <div>{children}</div>;
}

// apps/web/src/components/layout/auth-layout.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyInfo } from "@/api/user/user.server";

async function AuthGate({ children }: { children: React.ReactNode }) {
  const user: any = await getMyInfo();

  if (user?.statusCode === 401) {
    // Already on a public route, so just render the page (e.g. /login).
    return <>{children}</>;
  }

  if (user?.organization?.slug) {
    redirect(`/${user.organization.slug}/dashboard`);
  }

  return <>{children}</>;
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading...
        </div>
      }
    >
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
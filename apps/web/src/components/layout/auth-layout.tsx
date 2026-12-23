import { redirect } from "next/navigation";
import { getMyInfo } from "@/api/user/user.server";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user: any = await getMyInfo();

  // return <>user: {JSON.stringify(user)}</>
  if (user?.organization?.slug) {
    redirect(`/${user.organization.slug}/dashboard`);
  }

  if (user.statusCode === 401) {
    console.log("User is authenticated, redirecting to memberships page", user);
    redirect("/login");
  }

  return <>{children}</>;
}
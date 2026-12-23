import { Suspense } from "react";
import LoginForm from "@/components/login/login-form";
export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading login...</div>}>
      <LoginForm />
    </Suspense>
  );
}

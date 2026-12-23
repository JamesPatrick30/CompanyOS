import { Suspense } from "react";
import RegisterForm from "@/components/register/register-form";

export default function SignUpPage() {
  return (
    <Suspense fallback={<div>Loading registration...</div>}>
      <RegisterForm />
    </Suspense>
  );
}

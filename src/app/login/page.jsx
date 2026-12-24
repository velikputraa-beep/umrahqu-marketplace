import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-ivory-card" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}

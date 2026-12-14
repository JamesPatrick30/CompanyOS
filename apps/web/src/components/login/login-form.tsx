"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { login } from "../../api/auth";
import type { LoginRequest } from "@repo/types";
import { useRouter } from "next/dist/client/components/navigation";
import { useSearchParams } from "next/navigation";

export default function LoginForm() {
  const searchParams = useSearchParams();

  const redirectTo = searchParams.get("redirectTo");
  const router = useRouter();
  const [form, setForm] = useState<LoginRequest>({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const handleRedirectToSignup = () => {
    if (redirectTo) {
      router.push(`/register?redirectTo=${encodeURIComponent(redirectTo)}`);
      return;
    }
    router.push("/register");
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await login(form);

      if (redirectTo) {
        router.replace(redirectTo);
        return;
      }
      router.replace(response.redirectTo);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-4">
      <div className="w-full max-w-6xl min-h-[680px] bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden grid md:grid-cols-2">
        {/* Branding Section */}
        <section className="hidden md:flex flex-col justify-between bg-[#101828] p-12 text-white">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
                <span className="text-[#101828] font-bold text-xl">C</span>
              </div>

              <span className="text-xl font-semibold tracking-tight">
                CompanyOS
              </span>
            </div>
          </div>

          <div className="max-w-md">
            <p className="text-sm text-gray-400 mb-5 tracking-widest uppercase">
              Your company. One workspace.
            </p>

            <h1 className="text-5xl font-semibold tracking-tight leading-tight">
              Everything your team needs.
              <span className="text-gray-400"> In one place.</span>
            </h1>

            <p className="mt-6 text-gray-400 leading-relaxed">
              Manage your people, departments, operations, and company workflows
              through one connected workspace.
            </p>
          </div>

          <div className="flex justify-between text-xs text-gray-500">
            <span>© 2026 CompanyOS</span>
            <span>Built for better work.</span>
          </div>
        </section>

        {/* Login Section */}
        <section className="flex items-center justify-center p-8 sm:p-12 lg:p-16">
          <div className="w-full max-w-md">
            <div className="mb-10">
              <div className="flex md:hidden items-center gap-3 mb-10">
                <div className="w-10 h-10 rounded-xl bg-[#101828] flex items-center justify-center">
                  <span className="text-white font-bold text-xl">C</span>
                </div>

                <span className="text-xl font-semibold text-gray-900">
                  CompanyOS
                </span>
              </div>

              <p className="text-sm font-medium text-gray-500 mb-3">
                Welcome back
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-gray-900">
                Sign in to your account
              </h2>

              <p className="text-gray-500 mt-3 text-sm">
                Enter your credentials to access your workspace.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/5"
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-gray-700"
                  >
                    Password
                  </label>

                  <a
                    href="/forgot-password"
                    className="text-sm font-medium text-gray-900 hover:underline"
                  >
                    Forgot password?
                  </a>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full h-12 px-4 pr-12 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/5"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#101828] text-white font-medium flex items-center justify-center gap-2 hover:bg-gray-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Don't have an account?{" "}
                <button
                  onClick={handleRedirectToSignup}
                  className="font-semibold text-gray-900 hover:underline"
                >
                  Create an account
                </button>
              </p>
            </div>

            <p className="mt-12 text-center text-xs text-gray-400">
              By continuing, you agree to CompanyOS's Terms of Service and
              Privacy Policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

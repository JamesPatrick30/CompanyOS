"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";

import { signUp } from "../../api/auth";
import type { SignUpRequest } from "@repo/types";

import { useRouter, useSearchParams } from "next/navigation";

export default function RegisterForm() {
  const searchParams = useSearchParams();

  const redirectTo = searchParams.get("redirectTo");
  const router = useRouter();

  const [form, setForm] = useState<SignUpRequest>({
    name: "",
    email: "",
    password: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    if (form.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await signUp(form);

      // TODO: Redirect to login or onboarding.
      // Example: router.push('/login');

      handleRedirectToLogin();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRedirectToLogin = () => {
    if (redirectTo) {
      router.push(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
      return;
    }
    router.push("/login");
  };

  return (
    <main className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-4">
      <div className="w-full max-w-6xl min-h-[680px] bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden grid md:grid-cols-2">
        {/* Branding */}
        <section className="hidden md:flex flex-col justify-between bg-[#101828] p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
              <span className="text-[#101828] font-bold text-xl">C</span>
            </div>

            <span className="text-xl font-semibold tracking-tight">
              CompanyOS
            </span>
          </div>

          <div className="max-w-md">
            <p className="text-sm text-gray-400 mb-5 tracking-widest uppercase">
              Work better. Together.
            </p>

            <h1 className="text-5xl font-semibold tracking-tight leading-tight">
              Build a better way to work.
              <span className="text-gray-400"> Starting here.</span>
            </h1>

            <p className="mt-6 text-gray-400 leading-relaxed">
              Bring your people, operations, and workflows together in one
              connected company workspace.
            </p>

            <div className="mt-10 space-y-4">
              {[
                "Organize your company",
                "Manage teams and departments",
                "Streamline everyday operations",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-gray-300"
                >
                  <CheckCircle2 size={18} className="text-gray-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between text-xs text-gray-500">
            <span>© 2026 CompanyOS</span>
            <span>Built for better work.</span>
          </div>
        </section>

        {/* Signup Form */}
        <section className="flex items-center justify-center p-8 sm:p-12 lg:p-16">
          <div className="w-full max-w-md">
            <div className="flex md:hidden items-center gap-3 mb-10">
              <div className="w-10 h-10 rounded-xl bg-[#101828] flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>

              <span className="text-xl font-semibold text-gray-900">
                CompanyOS
              </span>
            </div>

            <div className="mb-8">
              <p className="text-sm font-medium text-gray-500 mb-3">
                Get started
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-gray-900">
                Create your account
              </h2>

              <p className="text-gray-500 mt-3 text-sm">
                Start managing your work with CompanyOS.
              </p>
            </div>

            <form onSubmit={handleSignUp} className="space-y-5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Full name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  placeholder="John Doe"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/5"
                />
              </div>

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
                  autoComplete="email"
                  required
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/5"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full h-12 px-4 pr-12 rounded-xl border border-gray-200 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/5"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    className="w-full h-12 px-4 pr-12 rounded-xl border border-gray-200 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/5"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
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
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{" "}
                <button
                  onClick={handleRedirectToLogin}
                  className="font-semibold text-gray-900 hover:underline"
                >
                  Sign in
                </button>
              </p>
            </div>

            <p className="mt-10 text-center text-xs text-gray-400">
              By creating an account, you agree to our Terms of Service and
              Privacy Policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

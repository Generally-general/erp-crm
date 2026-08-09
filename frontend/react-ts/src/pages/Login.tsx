import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LockKeyhole, Mail } from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { token, login } = useAuth();

  const [email, setEmail] = useState("admin@test.com");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (token) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, role, name } = response.data;

      login(token, role, name);

      navigate("/");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-background) px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <h1 className="text-[28px] font-bold">
            Fund<span className="text-(--color-primary)">sRoom</span>
          </h1>

          <p className="mt-2 text-[13px] text-(--color-text-secondary)">
            ERP & CRM Operations Portal
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-[20px] font-bold">
              Welcome back
            </h2>

            <p className="mt-1 text-[12px] text-(--color-text-muted)">
              Sign in to manage your operations.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-(--color-danger)">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="mb-2 block text-[13px] font-semibold">
                Email
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="h-11 w-full rounded-lg border border-(--color-border) bg-white pl-10 pr-3 text-[12px] outline-none transition-all focus:border-(--color-primary)"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-[13px] font-semibold">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)"
                />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="h-11 w-full rounded-lg border border-(--color-border) bg-white pl-10 pr-3 text-[12px] outline-none transition-all focus:border-(--color-primary)"
                />
              </div>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center rounded-lg bg-(--color-primary) px-4 text-[13px] font-bold text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 rounded-lg bg-blue-50 p-4">
            <p className="text-[11px] font-semibold text-(--color-primary)">
              Demo Access
            </p>

            <p className="mt-1 text-[11px] text-(--color-text-secondary)">
              admin@test.com · password123
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-(--color-text-muted)">
          Internal Operations Portal
        </p>
      </div>
    </div>
  );
}
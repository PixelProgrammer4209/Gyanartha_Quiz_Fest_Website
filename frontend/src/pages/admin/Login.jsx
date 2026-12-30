import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import api from "../../lib/api";
import { ASSETS, FEST } from "../../data/placeholders";

const Login = ({ user, authLoading, onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!authLoading && user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const loggedInUser = await api.login({ email, password });
      onLogin(loggedInUser);
      const destination =
        typeof location.state?.from === "string"
          ? location.state.from
          : "/admin";
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Could not sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="theme-dark flex min-h-screen flex-col bg-page">
      <header className="border-b border-parchment/20 bg-surface">
        <div className="container-page flex min-h-[64px] items-center py-2">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <img
              src={ASSETS.logo}
              alt=""
              className="h-9 w-9 rounded-lg"
              width="36"
              height="36"
            />
            <span className="whitespace-nowrap text-sm font-bold tracking-tight text-ink sm:text-base">
              {FEST.name} <span className="text-accent">{FEST.year}</span>
            </span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-12">
        <div className="w-full max-w-md">
          <div className="card p-5 sm:p-8">
            <p className="section-eyebrow">Organiser access</p>
            <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-[-0.03em] text-ink sm:text-3xl">
              Admin login
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Sign in to review registrations, verify payments, and manage fest
              settings.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="label">
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="username"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="label">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                  className="input"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-full"
              >
                {submitting ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-ink"
            >
              ← Back to the fest website
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;

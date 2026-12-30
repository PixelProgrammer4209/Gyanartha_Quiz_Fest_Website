import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../lib/api";
import { ASSETS, FEST } from "../../data/placeholders";
import RegistrationsTab from "../../components/admin/RegistrationsTab";
import SettingsTab from "../../components/admin/SettingsTab";

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState("registrations");
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.logout();
    } catch {
      // Clear local session even if the server call fails
    } finally {
      onLogout();
      navigate("/admin/login", { replace: true });
    }
  };

  return (
    <div className="theme-dark min-h-screen bg-page">
      <header className="border-b border-parchment/20 bg-surface">
        <div className="container-page flex min-h-[64px] items-center justify-between gap-3 py-2">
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
            <span className="hidden whitespace-nowrap text-sm font-bold tracking-tight text-ink sm:inline">
              {FEST.name} Admin
            </span>
            <span className="whitespace-nowrap text-sm font-bold tracking-tight text-ink sm:hidden">
              Admin
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-ink">
                {user?.name}
              </p>
              <p className="text-xs capitalize leading-tight text-subtle">
                {user?.role}
              </p>
            </div>
            <Link
              to="/"
              className="btn btn-secondary min-h-[40px] whitespace-nowrap px-2.5 text-[11px] sm:min-h-[44px] sm:px-3.5 sm:text-[13px]"
            >
              View site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="btn btn-secondary min-h-[40px] whitespace-nowrap px-2.5 text-[11px] sm:min-h-[44px] sm:px-3.5 sm:text-[13px]"
            >
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
        </div>
      </header>

      <main className="container-page py-6 sm:py-10">
        <div className="max-w-2xl">
          <p className="section-eyebrow">Organiser dashboard</p>
          <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-[-0.03em] text-ink sm:text-3xl">
            Registrations & fest control
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {isAdmin
              ? "Review payments, manage check-ins, and update public fest settings and quiz details."
              : "Review payments and manage fest-day check-ins. Settings are restricted to admins."}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="mt-6 flex gap-1 overflow-x-auto border-b border-parchment/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "registrations"}
            onClick={() => setActiveTab("registrations")}
            className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap border-b-2 px-3 text-sm font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeTab === "registrations"
                ? "border-accent text-accent"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            Registrations
          </button>
          {isAdmin && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
              className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap border-b-2 px-3 text-sm font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                activeTab === "settings"
                  ? "border-accent text-accent"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              Settings & Quizzes
            </button>
          )}
        </div>

        <div className="mt-6">
          {activeTab === "registrations" && <RegistrationsTab />}
          {activeTab === "settings" && isAdmin && <SettingsTab />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

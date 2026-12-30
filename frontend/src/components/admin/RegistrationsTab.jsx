import React, { useEffect, useState } from "react";
import api from "../../lib/api";
import { formatDateTime, formatInr } from "../../lib/format";
import { EmailBadge, StatusBadge } from "../StatusBadge";
import RegistrationDetail from "./RegistrationDetail";

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
];

const RegistrationsTab = () => {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [selected, setSelected] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [emailStatusMap, setEmailStatusMap] = useState({});
  const [listNotice, setListNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.getRegistrations({
          status: statusFilter,
          search: search.trim(),
        });
        if (!cancelled) setRegistrations(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load registrations.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [statusFilter, search, reloadTick]);

  const applyUpdate = (updated, emailStatus) => {
    setRegistrations((prev) =>
      prev.map((item) =>
        item.id === updated.id ? { ...item, ...updated } : item
      )
    );
    setSelected((prev) =>
      prev && prev.id === updated.id ? { ...prev, ...updated } : prev
    );
    if (emailStatus && emailStatus !== "not_applicable") {
      setEmailStatusMap((prev) => ({
        ...prev,
        [updated.id]: emailStatus,
      }));
    }
  };

  const handleCheckIn = async (registration) => {
    setBusyId(registration.id);
    setListNotice(null);
    try {
      const result = await api.checkInRegistration(
        registration.id,
        !registration.checked_in
      );
      applyUpdate(result.registration);
      setListNotice({
        type: "success",
        text: result.registration.checked_in
          ? `${registration.reg_code} checked in.`
          : `${registration.reg_code} check-in removed.`,
      });
    } catch (err) {
      setListNotice({
        type: "error",
        text: err.message || "Could not update check-in status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="card p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <label htmlFor="registration-search" className="label">
              Search registrations
            </label>
            <input
              id="registration-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by reg code, team name, or UTR"
              className="input"
            />
          </div>
          <div>
            <p className="label">Payment status</p>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter by payment status"
            >
              {FILTERS.map((filter) => {
                const active = statusFilter === filter.value;
                return (
                  <button
                    key={filter.value || "all"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(filter.value)}
                    className={`btn min-h-[40px] px-2.5 py-2 text-[11px] sm:min-h-[44px] sm:px-3.5 sm:text-[13px] ${
                      active
                        ? "bg-accent text-page hover:bg-accent-hover"
                        : "border border-parchment/20 bg-surface text-ink hover:bg-parchment/10"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {listNotice && (
        <div
          role="status"
          className={`mt-4 rounded-md border p-3 text-sm ${
            listNotice.type === "error"
              ? "border-red-400/30 bg-red-400/10 text-red-200"
              : "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
          }`}
        >
          {listNotice.text}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {loading && registrations.length === 0
            ? "Loading registrations…"
            : `${registrations.length} registration${
                registrations.length === 1 ? "" : "s"
              }`}
        </p>
        {loading && registrations.length > 0 && (
          <p className="text-xs text-subtle">Updating…</p>
        )}
      </div>

      {error && (
        <div className="card mt-4 p-5">
          <p className="text-sm text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => setReloadTick((tick) => tick + 1)}
            className="btn btn-secondary mt-3"
          >
            Try again
          </button>
        </div>
      )}

      {!error && !loading && registrations.length === 0 && (
        <div className="card mt-4 p-8 text-center">
          <p className="text-sm font-medium text-ink">
            No registrations found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try a different status filter or search term.
          </p>
        </div>
      )}

      {!error && registrations.length > 0 && (
        <ul className="mt-4 space-y-3">
          {registrations.map((registration) => {
            const leader = registration.members?.find(
              (member) => member.is_leader
            );
            return (
              <li key={registration.id} className="card p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">
                        {registration.reg_code}
                      </span>
                      <StatusBadge status={registration.payment_status} />
                      <EmailBadge
                        emailSent={registration.email_sent}
                        emailStatus={emailStatusMap[registration.id]}
                      />
                      {registration.checked_in && (
                        <span className="pill pill-green">Checked in</span>
                      )}
                    </div>

                    <p className="mt-2 break-words text-base font-semibold text-ink sm:truncate">
                      {registration.team_name ||
                        leader?.full_name ||
                        "Unnamed team"}
                    </p>
                    <p className="mt-1 break-words text-sm text-muted">
                      {formatDateTime(registration.created_at)} ·{" "}
                      {formatInr(registration.total_fee_inr)} · UTR{" "}
                      <span className="break-all font-mono">
                        {registration.utr_number}
                      </span>
                    </p>
                    <p className="mt-1 break-words text-sm text-muted">
                      {registration.members?.length || 0} member
                      {registration.members?.length === 1 ? "" : "s"} ·{" "}
                      {(registration.quizzes || [])
                        .map((quiz) => quiz.title)
                        .join(", ") || "No quizzes"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setSelected(registration)}
                      className="btn btn-secondary px-3 text-[11px] sm:px-5 sm:text-[13px]"
                    >
                      View details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCheckIn(registration)}
                      disabled={busyId === registration.id}
                      aria-pressed={Boolean(registration.checked_in)}
                      className="btn btn-secondary px-3 text-[11px] sm:px-5 sm:text-[13px]"
                    >
                      {busyId === registration.id
                        ? "Updating…"
                        : registration.checked_in
                          ? "Undo check-in"
                          : "Check in"}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {selected && (
        <RegistrationDetail
          key={selected.id}
          registration={{
            ...selected,
            email_status: emailStatusMap[selected.id],
          }}
          onClose={() => setSelected(null)}
          onUpdate={applyUpdate}
        />
      )}
    </div>
  );
};

export default RegistrationsTab;

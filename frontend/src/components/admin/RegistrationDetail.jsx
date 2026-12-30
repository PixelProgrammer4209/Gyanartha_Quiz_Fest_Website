import React, { useEffect, useState } from "react";
import api from "../../lib/api";
import {
  formatCategory,
  formatDateTime,
  formatInr,
} from "../../lib/format";
import { EmailBadge, StatusBadge } from "../StatusBadge";
import ScreenshotModal from "./ScreenshotModal";

const NOTICE_STYLES = {
  success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
  warning: "border-accent/40 bg-accent/10 text-parchment",
  error: "border-red-400/30 bg-red-400/10 text-red-200",
};

const RegistrationDetail = ({ registration, onClose, onUpdate }) => {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectNote, setRejectNote] = useState(
    registration.rejection_note || ""
  );
  const [busy, setBusy] = useState(null);
  const [notice, setNotice] = useState(null);
  const [screenshotOpen, setScreenshotOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !screenshotOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, screenshotOpen]);

  const handleVerify = async () => {
    setBusy("verify");
    setNotice(null);
    try {
      const result = await api.verifyRegistration(registration.id, {
        status: "verified",
      });
      onUpdate(result.registration, result.email_status);

      let emailMessage = "Email not sent.";
      if (result.email_status === "sent") {
        emailMessage = "Confirmation email sent to the team leader.";
      } else if (result.email_status === "skipped_no_smtp") {
        emailMessage = "Email skipped (SMTP is not configured).";
      } else if (result.email_status === "failed") {
        emailMessage = "Verification saved, but the email failed to send.";
      }

      setNotice({
        type: result.email_status === "failed" ? "warning" : "success",
        text: `Payment verified. ${emailMessage}`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Could not verify this registration.",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleReject = async (event) => {
    event.preventDefault();
    setBusy("reject");
    setNotice(null);
    try {
      const result = await api.verifyRegistration(registration.id, {
        status: "rejected",
        rejection_note: rejectNote.trim() || undefined,
      });
      onUpdate(result.registration, result.email_status);
      setRejectOpen(false);
      setNotice({
        type: "success",
        text: "Registration marked as rejected.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Could not reject this registration.",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleCheckIn = async () => {
    setBusy("checkin");
    setNotice(null);
    try {
      const result = await api.checkInRegistration(
        registration.id,
        !registration.checked_in
      );
      onUpdate(result.registration);
      setNotice({
        type: "success",
        text: result.registration.checked_in
          ? "Team marked as checked in."
          : "Check-in removed.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Could not update check-in status.",
      });
    } finally {
      setBusy(null);
    }
  };

  const members = registration.members || [];
  const quizzes = registration.quizzes || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-2 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Registration ${registration.reg_code}`}
    >
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-parchment/20 bg-surface sm:max-h-[90vh]">
        <div className="flex items-start justify-between gap-3 border-b border-parchment/20 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono text-sm font-bold text-ink">
                {registration.reg_code}
              </p>
              <StatusBadge status={registration.payment_status} />
              <EmailBadge
                emailSent={registration.email_sent}
                emailStatus={registration.email_status}
              />
              {registration.checked_in && (
                <span className="pill pill-green">Checked in</span>
              )}
            </div>
            <h2 className="mt-2 truncate text-lg font-semibold text-ink">
              {registration.team_name || "Unnamed team"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary shrink-0 px-3"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {notice && (
            <div
              role="status"
              className={`mb-5 rounded-md border p-3 text-sm ${NOTICE_STYLES[notice.type] || NOTICE_STYLES.success}`}
            >
              {notice.text}
            </div>
          )}

          <dl className="grid gap-4 border-b border-parchment/20 pb-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                Total fee
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {formatInr(registration.total_fee_inr)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                UTR / transaction ID
              </dt>
              <dd className="mt-1 break-all font-mono text-sm font-semibold text-ink">
                {registration.utr_number || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                Submitted
              </dt>
              <dd className="mt-1 text-sm text-ink">
                {formatDateTime(registration.created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                Verified
              </dt>
              <dd className="mt-1 text-sm text-ink">
                {formatDateTime(registration.verified_at)}
              </dd>
            </div>
            {registration.rejection_note && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                  Rejection note
                </dt>
                <dd className="mt-1 rounded-md border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
                  {registration.rejection_note}
                </dd>
              </div>
            )}
          </dl>

          <section className="mt-5">
            <h3 className="text-sm font-semibold text-ink">
              Team members ({members.length})
            </h3>
            <ul className="mt-3 space-y-3">
              {members.length === 0 && (
                <li className="text-sm text-muted">No member details.</li>
              )}
              {members.map((member) => (
                <li
                  key={member.id}
                  className="rounded-md border border-parchment/20 bg-page p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {member.full_name}
                    </span>
                    {member.is_leader && (
                      <span className="pill pill-neutral">Team leader</span>
                    )}
                    <span className="pill pill-neutral">
                      {formatCategory(member.category)}
                    </span>
                    {member.age && (
                      <span className="pill pill-neutral">
                        Age {member.age}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 break-all text-sm text-muted">
                    {member.email}
                    {member.phone ? ` · ${member.phone}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-5">
            <h3 className="text-sm font-semibold text-ink">
              Registered quizzes ({quizzes.length})
            </h3>
            <ul className="mt-3 space-y-2">
              {quizzes.length === 0 && (
                <li className="text-sm text-muted">No quizzes listed.</li>
              )}
              {quizzes.map((quiz) => (
                <li
                  key={quiz.id}
                  className="flex items-center justify-between gap-3 rounded-md border border-parchment/20 bg-page px-3 py-2.5"
                >
                  <span className="min-w-0 break-words text-sm font-medium text-ink">
                    {quiz.title}
                  </span>
                  <span className="pill pill-neutral shrink-0">
                    Day {quiz.quiz_day}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-5">
            <h3 className="text-sm font-semibold text-ink">
              Payment screenshot
            </h3>
            {registration.screenshot_path ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setScreenshotOpen(true)}
                  className="btn btn-secondary"
                >
                  Preview payment screenshot
                </button>
                <p className="text-xs text-subtle">
                  Protected view — login required.
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">
                No screenshot was uploaded with this registration.
              </p>
            )}
          </section>

          <section className="mt-6 border-t border-parchment/20 pt-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={handleVerify}
                disabled={
                  busy !== null || registration.payment_status === "verified"
                }
                className="btn btn-success w-full sm:w-auto"
              >
                {busy === "verify" ? "Verifying…" : "Verify payment"}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!rejectOpen) {
                    setRejectNote(registration.rejection_note || "");
                  }
                  setRejectOpen((prev) => !prev);
                }}
                disabled={busy !== null}
                className="btn btn-danger w-full sm:w-auto"
              >
                {rejectOpen ? "Cancel rejection" : "Reject payment"}
              </button>

              <button
                type="button"
                onClick={handleCheckIn}
                disabled={busy !== null}
                aria-pressed={Boolean(registration.checked_in)}
                className="btn btn-secondary w-full sm:w-auto"
              >
                {busy === "checkin"
                  ? "Updating…"
                  : registration.checked_in
                    ? "Undo check-in"
                    : "Mark as checked in"}
              </button>
            </div>

            {rejectOpen && (
              <form
                onSubmit={handleReject}
                className="mt-4 rounded-md border border-parchment/20 bg-page p-4"
              >
                <label htmlFor="rejection_note" className="label">
                  Rejection note{" "}
                  <span className="font-normal text-subtle">(optional)</span>
                </label>
                <textarea
                  id="rejection_note"
                  value={rejectNote}
                  onChange={(event) => setRejectNote(event.target.value)}
                  rows={3}
                  maxLength={300}
                  placeholder="e.g. UTR not found in bank statement"
                  className="input h-auto"
                />
                <p className="hint">{rejectNote.length}/300 characters</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={busy !== null}
                    className="btn btn-danger"
                  >
                    {busy === "reject"
                      ? "Rejecting…"
                      : "Confirm rejection"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectOpen(false)}
                    disabled={busy !== null}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>

      {screenshotOpen && (
        <ScreenshotModal
          registrationId={registration.id}
          onClose={() => setScreenshotOpen(false)}
        />
      )}
    </div>
  );
};

export default RegistrationDetail;

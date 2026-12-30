import React from "react";

const STATUS_STYLES = {
  pending: { label: "Pending", className: "pill pill-amber" },
  verified: { label: "Verified", className: "pill pill-green" },
  rejected: { label: "Rejected", className: "pill pill-red" },
};

export const StatusBadge = ({ status }) => {
  const entry = STATUS_STYLES[status] || {
    label: status || "Unknown",
    className: "pill pill-neutral",
  };
  return <span className={entry.className}>{entry.label}</span>;
};

const EMAIL_STATUS_LABELS = {
  sent: "Email sent",
  skipped_no_smtp: "Email skipped (SMTP not configured)",
  failed: "Email failed",
  not_applicable: "Email not applicable",
};

export const EmailBadge = ({ emailSent, emailStatus }) => {
  if (emailStatus) {
    const isSent = emailStatus === "sent";
    const isFailed =
      emailStatus === "failed" || emailStatus === "skipped_no_smtp";
    return (
      <span
        className={
          isSent
            ? "pill pill-green"
            : isFailed
              ? "pill pill-amber"
              : "pill pill-neutral"
        }
      >
        {EMAIL_STATUS_LABELS[emailStatus] || emailStatus}
      </span>
    );
  }

  return (
    <span className={emailSent ? "pill pill-green" : "pill pill-neutral"}>
      {emailSent ? "Email sent" : "Email not sent"}
    </span>
  );
};

export default StatusBadge;

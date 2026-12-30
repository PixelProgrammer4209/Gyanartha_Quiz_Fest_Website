import React, { useEffect, useRef, useState } from "react";
import api from "../../lib/api";

const ScreenshotModal = ({ registrationId, onClose }) => {
  const [src, setSrc] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setLoading(true);
    setError("");
    setSrc("");

    api
      .getScreenshotBlob(registrationId)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load screenshot.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [registrationId]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onCloseRef.current?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-2 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Payment screenshot preview"
    >
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-parchment/20 bg-surface sm:max-h-[90vh]">
        <div className="flex items-center justify-between gap-3 border-b border-parchment/20 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Payment screenshot
            </h2>
            <p className="text-xs text-subtle">
              Loaded securely with your admin session.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary px-3"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-page p-4 sm:p-6">
          {loading && (
            <p className="py-16 text-center text-sm text-muted">
              Loading screenshot…
            </p>
          )}
          {!loading && error && (
            <p className="py-16 text-center text-sm text-red-300">{error}</p>
          )}
          {!loading && !error && src && (
            <img
              src={src}
              alt="Payment screenshot"
              className="mx-auto max-h-[70vh] w-auto max-w-full rounded-md border border-parchment/20 bg-softwhite object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ScreenshotModal;

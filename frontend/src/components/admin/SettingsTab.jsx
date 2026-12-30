import React, { useCallback, useEffect, useState } from "react";
import api from "../../lib/api";
import QuizEditor from "./QuizEditor";

const normalizeSettings = (data = {}) => ({
  fest_dates: data.fest_dates || "",
  venue: data.venue || "",
  upi_id: data.upi_id || "",
  whatsapp_group_link: data.whatsapp_group_link || "",
  registrations_open: data.registrations_open === "true" ? "true" : "false",
});

const SettingsTab = () => {
  const [settings, setSettings] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [settingsData, quizzesData] = await Promise.all([
        api.getAdminSettings(),
        api.getQuizzes(),
      ]);
      setSettings(normalizeSettings(settingsData));
      setQuizzes(quizzesData);
    } catch (err) {
      setError(err.message || "Could not load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateSetting = (key, value) => {
    setSettingsNotice(null);
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    setSettingsNotice(null);
    try {
      await api.updateAdminSettings({
        fest_dates: settings.fest_dates,
        venue: settings.venue,
        upi_id: settings.upi_id,
        whatsapp_group_link: settings.whatsapp_group_link,
        registrations_open: settings.registrations_open === "true" ? "true" : "false",
      });
      setSettingsNotice({ type: "success", text: "Fest settings saved." });
    } catch (err) {
      setSettingsNotice({
        type: "error",
        text: err.message || "Could not save settings.",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleQuizSaved = (updatedQuiz) => {
    setQuizzes((prev) =>
      prev.map((quiz) => (quiz.id === updatedQuiz.id ? updatedQuiz : quiz))
    );
  };

  if (loading) {
    return (
      <div className="card p-8 text-center text-sm text-muted">
        Loading settings…
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6 sm:p-8">
        <p className="text-sm text-red-300">{error}</p>
        <button
          type="button"
          onClick={loadData}
          className="btn btn-secondary mt-4"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveSettings} className="card p-4 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-ink">Fest settings</h2>
          <p className="mt-1 text-sm text-muted">
            These values appear on the public home and registration pages.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="setting-fest-dates" className="label">
              Fest dates
            </label>
            <input
              id="setting-fest-dates"
              type="text"
              value={settings.fest_dates}
              onChange={(event) =>
                updateSetting("fest_dates", event.target.value)
              }
              placeholder="e.g. 13–14 March 2027"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="setting-venue" className="label">
              Venue
            </label>
            <input
              id="setting-venue"
              type="text"
              value={settings.venue}
              onChange={(event) => updateSetting("venue", event.target.value)}
              placeholder="e.g. GEC Thrissur"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="setting-upi" className="label">
              UPI ID
            </label>
            <input
              id="setting-upi"
              type="text"
              value={settings.upi_id}
              onChange={(event) => updateSetting("upi_id", event.target.value)}
              placeholder="e.g. club@upi"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="setting-whatsapp" className="label">
              WhatsApp group link
            </label>
            <input
              id="setting-whatsapp"
              type="url"
              value={settings.whatsapp_group_link}
              onChange={(event) =>
                updateSetting("whatsapp_group_link", event.target.value)
              }
              placeholder="https://chat.whatsapp.com/..."
              className="input"
            />
            <p className="hint">
              Sent to verified team leaders by email. Never shown publicly.
            </p>
          </div>
        </div>

        <div className="mt-5">
          <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4 rounded-md border border-parchment/20 bg-page px-4 py-3">
            <span>
              <span className="block text-sm font-medium text-ink">
                Registrations open
              </span>
              <span className="block text-xs text-subtle">
                Turn off to show the closed banner and disable new submissions.
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.registrations_open === "true"}
              onChange={(event) =>
                updateSetting(
                  "registrations_open",
                  event.target.checked ? "true" : "false"
                )
              }
              className="h-5 w-5 shrink-0 accent-accent"
            />
          </label>
        </div>

        {settingsNotice && (
          <div
            role="status"
            className={`mt-4 rounded-md border p-3 text-sm ${
              settingsNotice.type === "error"
                ? "border-red-400/30 bg-red-400/10 text-red-200"
                : "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
            }`}
          >
            {settingsNotice.text}
          </div>
        )}

        <button
          type="submit"
          disabled={savingSettings}
          className="btn btn-primary mt-5 w-full sm:w-auto"
        >
          {savingSettings ? "Saving…" : "Save settings"}
        </button>
      </form>

      <section>
        <div>
          <h2 className="text-lg font-semibold text-ink">Quizzes</h2>
          <p className="mt-1 text-sm text-muted">
            Update each quiz's details, fee, slot, and open status. Changes
            appear on the public site immediately.
          </p>
        </div>

        <div className="mt-4 space-y-4">
          {quizzes.length === 0 && (
            <div className="card p-6 text-sm text-muted">
              No quizzes found.
            </div>
          )}
          {quizzes.map((quiz) => (
            <QuizEditor
              key={quiz.id}
              quiz={quiz}
              onSaved={handleQuizSaved}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default SettingsTab;

import React, { useState } from "react";
import api from "../../lib/api";

const QuizEditor = ({ quiz, onSaved }) => {
  const [form, setForm] = useState({
    title: quiz.title || "",
    description: quiz.description || "",
    slot_time: quiz.slot_time || "",
    fee_inr: String(quiz.fee_inr ?? 0),
    prize_pool: quiz.prize_pool || "",
    quizmaster_name: quiz.quizmaster_name || "",
    is_registration_open: Boolean(quiz.is_registration_open),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const updateField = (field, value) => {
    setNotice("");
    setError("");
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const title = form.title.trim();
    if (title.length < 2) {
      setError("Title must be at least 2 characters.");
      return;
    }

    if (!/^\d+$/.test(String(form.fee_inr).trim())) {
      setError("Fee must be a whole number (0 or more).");
      return;
    }

    setSaving(true);
    try {
      const updated = await api.updateQuiz(quiz.id, {
        title,
        description: form.description.trim(),
        slot_time: form.slot_time.trim(),
        fee_inr: Number(form.fee_inr),
        prize_pool: form.prize_pool.trim(),
        quizmaster_name: form.quizmaster_name.trim(),
        is_registration_open: Boolean(form.is_registration_open),
      });
      onSaved(updated);
      setNotice("Quiz saved.");
    } catch (err) {
      setError(err.message || "Could not save quiz.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-parchment/20 pb-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3 className="break-words text-base font-semibold text-ink">
            {quiz.title || "Untitled quiz"}
          </h3>
          <span className="pill pill-neutral">Day {quiz.quiz_day}</span>
          <span className="pill pill-neutral break-all">{quiz.slug}</span>
        </div>
        <span
          className={
            form.is_registration_open ? "pill pill-green" : "pill pill-red"
          }
        >
          {form.is_registration_open ? "Open" : "Closed"}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`quiz-${quiz.id}-title`} className="label">
            Title
          </label>
          <input
            id={`quiz-${quiz.id}-title`}
            type="text"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            className="input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`quiz-${quiz.id}-description`} className="label">
            Description
          </label>
          <textarea
            id={`quiz-${quiz.id}-description`}
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={3}
            className="input h-auto"
          />
        </div>

        <div>
          <label htmlFor={`quiz-${quiz.id}-slot`} className="label">
            Slot time
          </label>
          <input
            id={`quiz-${quiz.id}-slot`}
            type="text"
            value={form.slot_time}
            onChange={(event) => updateField("slot_time", event.target.value)}
            placeholder="e.g. 10:00 AM – 12:00 PM"
            className="input"
          />
        </div>

        <div>
          <label htmlFor={`quiz-${quiz.id}-fee`} className="label">
            Fee (INR)
          </label>
          <input
            id={`quiz-${quiz.id}-fee`}
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={form.fee_inr}
            onChange={(event) => updateField("fee_inr", event.target.value)}
            className="input"
          />
        </div>

        <div>
          <label htmlFor={`quiz-${quiz.id}-prize`} className="label">
            Prize pool
          </label>
          <input
            id={`quiz-${quiz.id}-prize`}
            type="text"
            value={form.prize_pool}
            onChange={(event) => updateField("prize_pool", event.target.value)}
            className="input"
          />
        </div>

        <div>
          <label htmlFor={`quiz-${quiz.id}-quizmaster`} className="label">
            Quizmaster
          </label>
          <input
            id={`quiz-${quiz.id}-quizmaster`}
            type="text"
            value={form.quizmaster_name}
            onChange={(event) =>
              updateField("quizmaster_name", event.target.value)
            }
            className="input"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border border-parchment/20 bg-page px-3 py-2">
          <input
            type="checkbox"
            checked={form.is_registration_open}
            onChange={(event) =>
              updateField("is_registration_open", event.target.checked)
            }
            className="h-5 w-5 accent-accent"
          />
          <span className="text-sm font-medium text-ink">
            Registration open for this quiz
          </span>
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary w-full sm:w-auto"
        >
          {saving ? "Saving…" : "Save quiz"}
        </button>
        {notice && (
          <span role="status" className="text-sm text-emerald-200">
            {notice}
          </span>
        )}
      </div>
    </form>
  );
};

export default QuizEditor;

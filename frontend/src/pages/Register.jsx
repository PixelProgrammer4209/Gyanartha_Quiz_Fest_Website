import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../lib/api";
import { FEST } from "../data/placeholders";
import { formatInr } from "../lib/format";
import StatusBadge from "../components/StatusBadge";

const MAX_MEMBERS = 4;
const MAX_SCREENSHOT_MB = 3;
const ALLOWED_SCREENSHOT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const EMPTY_MEMBER = {
  full_name: "",
  email: "",
  phone: "",
  age: "",
  category: "",
};

const emptyMember = () => ({ ...EMPTY_MEMBER });

const Register = () => {
  const [searchParams] = useSearchParams();
  const preselectedQuiz = searchParams.get("quiz");

  const [settings, setSettings] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selectedIds, setSelectedIds] = useState([]);
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState([emptyMember()]);
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState(null);
  const [copied, setCopied] = useState(false);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const initializedSelection = useRef(false);
  const fileInputRef = useRef(null);
  const copyTimer = useRef(null);

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file]
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [settingsData, quizzesData] = await Promise.all([
        api.getSettings(),
        api.getQuizzes(),
      ]);
      setSettings(settingsData);
      setQuizzes(quizzesData);
    } catch (err) {
      setLoadError(err.message || FEST.loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (initializedSelection.current || quizzes.length === 0) return;
    initializedSelection.current = true;
    if (!preselectedQuiz) return;
    const id = Number(preselectedQuiz);
    const match = quizzes.find(
      (quiz) => quiz.id === id && quiz.is_registration_open
    );
    if (match) setSelectedIds([match.id]);
  }, [quizzes, preselectedQuiz]);

  const registrationsOpen = settings?.registrations_open === "true";
  const isClosed = !loading && !loadError && settings !== null && !registrationsOpen;

  const selectedQuizzes = useMemo(
    () =>
      quizzes.filter((quiz) => selectedIds.includes(quiz.id)),
    [quizzes, selectedIds]
  );

  const totalFee = useMemo(
    () => selectedQuizzes.reduce((sum, quiz) => sum + Number(quiz.fee_inr || 0), 0),
    [selectedQuizzes]
  );

  const clearError = (key) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const toggleQuiz = (quiz) => {
    if (isClosed || !quiz.is_registration_open) return;
    clearError("quizzes");
    setSelectedIds((prev) =>
      prev.includes(quiz.id)
        ? prev.filter((id) => id !== quiz.id)
        : [...prev, quiz.id]
    );
  };

  const updateMember = (index, field, value) => {
    clearError(`member-${index}-${field}`);
    setMembers((prev) =>
      prev.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      )
    );
  };

  const addMember = () => {
    if (members.length >= MAX_MEMBERS || isClosed) return;
    setMembers((prev) => [...prev, emptyMember()]);
  };

  const removeMember = (index) => {
    if (index === 0) return;
    setMembers((prev) => prev.filter((_, i) => i !== index));
    setErrors({});
  };

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    if (!selected) {
      setFile(null);
      return;
    }

    if (!ALLOWED_SCREENSHOT_TYPES.includes(selected.type)) {
      setFile(null);
      event.target.value = "";
      setErrors((prev) => ({
        ...prev,
        screenshot: "Upload a JPG, PNG, or WebP image.",
      }));
      return;
    }

    if (selected.size > MAX_SCREENSHOT_MB * 1024 * 1024) {
      setFile(null);
      event.target.value = "";
      setErrors((prev) => ({
        ...prev,
        screenshot: `Screenshot must be ${MAX_SCREENSHOT_MB} MB or smaller.`,
      }));
      return;
    }

    clearError("screenshot");
    setFile(selected);
  };

  const removeFile = () => {
    setFile(null);
    clearError("screenshot");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const copyUpiId = async () => {
    const upiId = settings?.upi_id || "";
    if (!upiId) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(upiId);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = upiId;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const validate = () => {
    const next = {};

    if (!registrationsOpen) {
      next.form = "Registrations are currently closed.";
    }

    if (selectedIds.length === 0) {
      next.quizzes = "Select at least one quiz.";
    } else {
      const closedSelection = selectedIds.some((id) => {
        const quiz = quizzes.find((item) => item.id === id);
        return quiz && !quiz.is_registration_open;
      });
      if (closedSelection) {
        next.quizzes = "Remove quizzes whose registration is closed.";
      }
    }

    if (teamName.trim().length > 120) {
      next.team_name = "Team name must be 120 characters or fewer.";
    }

    members.forEach((member, index) => {
      if (member.full_name.trim().length < 2) {
        next[`member-${index}-full_name`] =
          "Enter the member's full name (at least 2 characters).";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email.trim())) {
        next[`member-${index}-email`] = "Enter a valid email address.";
      }
      if (member.age !== "") {
        const age = Number(member.age);
        if (!Number.isInteger(age) || age < 5 || age > 119) {
          next[`member-${index}-age`] = "Enter an age between 5 and 119.";
        }
      }
      if (member.phone.trim()) {
        const phoneLength = member.phone.trim().length;
        if (phoneLength < 8 || phoneLength > 20) {
          next[`member-${index}-phone`] =
            "Phone number must be 8–20 characters.";
        }
      }
      if (
        !["school", "college", "working_professional"].includes(
          member.category
        )
      ) {
        next[`member-${index}-category`] = "Select a category.";
      }
    });

    if (utr.trim().length < 6) {
      next.utr_number = "Enter a valid UTR / transaction ID (min 6 characters).";
    } else if (utr.trim().length > 50) {
      next.utr_number = "UTR / transaction ID must be 50 characters or fewer.";
    }

    if (file) {
      if (!ALLOWED_SCREENSHOT_TYPES.includes(file.type)) {
        next.screenshot = "Upload a JPG, PNG, or WebP image.";
      } else if (file.size > MAX_SCREENSHOT_MB * 1024 * 1024) {
        next.screenshot = `Screenshot must be ${MAX_SCREENSHOT_MB} MB or smaller.`;
      }
    }

    setErrors(next);
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isClosed || submitting) return;

    setSubmitError("");
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      if (teamName.trim()) formData.append("team_name", teamName.trim());
      formData.append("utr_number", utr.trim());
      formData.append("quiz_ids", JSON.stringify(selectedIds));
      formData.append(
        "members",
        JSON.stringify(
          members.map((member) => {
            const payload = {
              full_name: member.full_name.trim(),
              email: member.email.trim(),
              category: member.category,
            };
            if (member.age !== "") payload.age = Number(member.age);
            if (member.phone.trim()) payload.phone = member.phone.trim();
            return payload;
          })
        )
      );
      if (file) formData.append("screenshot", file);

      const result = await api.registerTeam(formData);
      setConfirmed(result);
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    } catch (err) {
      if (err.details && typeof err.details === "object") {
        const mapped = {};
        if (err.details.quiz_ids?.[0]) mapped.quizzes = err.details.quiz_ids[0];
        if (err.details.utr_number?.[0]) {
          mapped.utr_number = err.details.utr_number[0];
        }
        if (err.details.team_name?.[0]) {
          mapped.team_name = err.details.team_name[0];
        }
        if (err.details.members?.[0]) mapped.form = err.details.members[0];
        if (Object.keys(mapped).length > 0) {
          setErrors((prev) => ({ ...prev, ...mapped }));
        }
      }
      setSubmitError(err.message || "Could not submit your registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmed(null);
    setSelectedIds([]);
    setTeamName("");
    setMembers([emptyMember()]);
    setUtr("");
    setFile(null);
    setErrors({});
    setSubmitError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
  };

  if (confirmed) {
    const registration = confirmed.registration;
    return (
      <div className="container-page max-w-3xl py-10 sm:py-20" data-reveal>
        <div className="card relative overflow-hidden p-5 text-center sm:p-10">
          <span className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />
          <span className="pill pill-green">Registration submitted</span>
          <h1 className="mt-5 font-display text-2xl font-bold uppercase leading-[0.98] tracking-[-0.03em] text-ink sm:text-4xl">
            You're in — payment verification is pending
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            {confirmed.message ||
              "Registration submitted! Verification is pending."}
          </p>

          <div className="mt-8 rounded-lg border border-parchment/20 bg-page p-4 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-subtle">
              Your registration code
            </p>
            <p className="mt-2 break-all font-mono text-2xl font-bold tracking-wider text-gold-deep sm:text-4xl">
              {registration.reg_code}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <StatusBadge status={registration.payment_status} />
              <span className="pill pill-neutral">
                Total fee: {formatInr(registration.total_fee_inr)}
              </span>
            </div>
          </div>

          <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-muted">
            Keep this code handy for fest-day check-in. Once our team verifies
            your UPI payment, the team leader will receive a confirmation email
            with the participants' WhatsApp group link.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/" className="btn btn-primary px-6">
              Back to home
            </Link>
            <button
              type="button"
              onClick={resetForm}
              className="btn btn-secondary px-6"
            >
              Register another team
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page max-w-6xl py-8 sm:py-14">
      <div className="border-b border-parchment/20 pb-6 sm:pb-8" data-reveal>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="section-eyebrow">Registration</p>
          <span className="editorial-label text-subtle">
            {FEST.name} {FEST.year}
          </span>
        </div>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(1.95rem,5vw,4.25rem)] font-bold uppercase leading-[0.95] tracking-[-0.03em] text-ink sm:mt-5 lg:leading-[0.92]">
          Register{" "}
          <span className="font-serif font-normal italic normal-case tracking-[-0.01em] text-violet">
            your team
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Pick your quizzes, add 1–4 members, and submit your UPI transaction
          details. It takes about two minutes.
        </p>
      </div>

      {loading && (
        <div className="card mt-8 p-8 text-center text-sm text-muted">
          {FEST.loading}
        </div>
      )}

      {!loading && loadError && (
        <div className="card mt-8 p-6 sm:p-8">
          <p className="text-sm text-danger">{loadError}</p>
          <button
            type="button"
            onClick={loadData}
            className="btn btn-secondary mt-4"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !loadError && (
        <>
          {isClosed && (
            <div
              role="status"
              className="mt-8 border border-gold/70 bg-gold/15 p-4 sm:p-5"
            >
              <p className="text-sm font-semibold text-ink">
                Registrations are currently closed
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {FEST.registrationsClosedNote}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
              <div className="space-y-6">
                {/* Step 1 */}
                <section className="card p-4 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 flex-none items-center justify-center border border-parchment/25 bg-page font-display text-sm font-bold text-gold-deep">
                      1
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-ink">
                        Pick quizzes
                      </h2>
                      <p className="mt-0.5 text-sm text-muted">
                        Select one or more quizzes. The total fee updates live.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    {quizzes.length === 0 && (
                      <p className="text-sm text-muted">
                        No quizzes are listed yet. Please check back soon.
                      </p>
                    )}
                    {quizzes.map((quiz) => {
                      const selected = selectedIds.includes(quiz.id);
                      const quizOpen = Boolean(quiz.is_registration_open);
                      const disabled = isClosed || !quizOpen;

                      return (
                        <button
                          key={quiz.id}
                          type="button"
                          role="checkbox"
                          aria-checked={selected}
                          disabled={disabled}
                          onClick={() => toggleQuiz(quiz)}
                          className={`flex min-h-[44px] w-full items-start gap-3 rounded-md border p-4 text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60 ${
                            selected
                              ? "border-gold bg-gold/15"
                              : "border-parchment/20 bg-surface hover:bg-parchment/5"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded border ${
                              selected
                                ? "border-gold bg-gold text-carbon"
                                : "border-parchment/25 bg-surface"
                            }`}
                            aria-hidden="true"
                          >
                            {selected && (
                              <svg
                                viewBox="0 0 16 16"
                                className="h-3.5 w-3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              >
                                <path
                                  d="M3.5 8.5l3 3 6-7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="pill pill-neutral">
                                Day {quiz.quiz_day}
                              </span>
                              <span className="pill pill-neutral">
                                {quiz.slot_time || FEST.tbd}
                              </span>
                              {!quizOpen && (
                                <span className="pill pill-red">Closed</span>
                              )}
                            </span>
                            <span className="mt-2 block text-sm font-semibold text-ink">
                              {quiz.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-muted">
                              {quiz.description || FEST.quizDescriptionFallback}
                            </span>
                            <span className="mt-2 block font-display text-sm font-semibold text-gold-deep">
                              {formatInr(quiz.fee_inr)}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {errors.quizzes && (
                    <p className="error-text">{errors.quizzes}</p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-parchment/20 bg-page px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {selectedIds.length} quiz
                        {selectedIds.length === 1 ? "" : "zes"} selected
                      </p>
                      <p className="text-xs text-subtle">
                        Live total fee preview
                      </p>
                    </div>
                    <p className="text-lg font-bold text-ink">
                      {formatInr(totalFee)}
                    </p>
                  </div>
                </section>

                {/* Step 2 */}
                <section className="card p-4 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 flex-none items-center justify-center border border-parchment/25 bg-page font-display text-sm font-bold text-gold-deep">
                      2
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-ink">
                        Team details
                      </h2>
                      <p className="mt-0.5 text-sm text-muted">
                        Add 1 to 4 members. Member 1 is the team leader.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="team_name" className="label">
                      Team name{" "}
                      <span className="font-normal text-subtle">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="team_name"
                      type="text"
                      value={teamName}
                      onChange={(event) => {
                        setTeamName(event.target.value);
                        clearError("team_name");
                      }}
                      disabled={isClosed}
                      placeholder="e.g. Quiz Wizards"
                      className="input"
                      maxLength={120}
                    />
                    <p className="hint">
                      Leave blank if you're registering solo or prefer not to
                      name your team.
                    </p>
                    {errors.team_name && (
                      <p className="error-text">{errors.team_name}</p>
                    )}
                  </div>

                  <div className="mt-5 space-y-4">
                    {members.map((member, index) => {
                      const isLeader = index === 0;
                      return (
                        <div
                          key={index}
                          className="rounded-md border border-parchment/20 bg-page p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-ink">
                                {isLeader
                                  ? "Team leader"
                                  : `Member ${index + 1}`}
                              </span>
                              {isLeader && (
                                <span className="pill pill-neutral">
                                  Receives email
                                </span>
                              )}
                            </div>
                            {!isLeader && (
                              <button
                                type="button"
                                onClick={() => removeMember(index)}
                                disabled={isClosed}
                                className="btn btn-secondary min-h-[44px] px-3 text-xs"
                              >
                                Remove
                              </button>
                            )}
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                              <label
                                htmlFor={`member-${index}-full_name`}
                                className="label"
                              >
                                Full name{" "}
                                <span className="text-danger">*</span>
                              </label>
                              <input
                                id={`member-${index}-full_name`}
                                type="text"
                                value={member.full_name}
                                onChange={(event) =>
                                  updateMember(
                                    index,
                                    "full_name",
                                    event.target.value
                                  )
                                }
                                disabled={isClosed}
                                autoComplete={isLeader ? "name" : "off"}
                                className="input"
                              />
                              {errors[`member-${index}-full_name`] && (
                                <p className="error-text">
                                  {errors[`member-${index}-full_name`]}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor={`member-${index}-email`}
                                className="label"
                              >
                                Email <span className="text-danger">*</span>
                              </label>
                              <input
                                id={`member-${index}-email`}
                                type="email"
                                value={member.email}
                                onChange={(event) =>
                                  updateMember(
                                    index,
                                    "email",
                                    event.target.value
                                  )
                                }
                                disabled={isClosed}
                                autoComplete={isLeader ? "email" : "off"}
                                className="input"
                              />
                              {errors[`member-${index}-email`] && (
                                <p className="error-text">
                                  {errors[`member-${index}-email`]}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor={`member-${index}-phone`}
                                className="label"
                              >
                                Phone{" "}
                                <span className="font-normal text-subtle">
                                  (optional)
                                </span>
                              </label>
                              <input
                                id={`member-${index}-phone`}
                                type="tel"
                                value={member.phone}
                                onChange={(event) =>
                                  updateMember(
                                    index,
                                    "phone",
                                    event.target.value
                                  )
                                }
                                disabled={isClosed}
                                autoComplete={isLeader ? "tel" : "off"}
                                className="input"
                              />
                              {errors[`member-${index}-phone`] && (
                                <p className="error-text">
                                  {errors[`member-${index}-phone`]}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor={`member-${index}-age`}
                                className="label"
                              >
                                Age{" "}
                                <span className="font-normal text-subtle">
                                  (optional)
                                </span>
                              </label>
                              <input
                                id={`member-${index}-age`}
                                type="number"
                                inputMode="numeric"
                                min="5"
                                max="119"
                                value={member.age}
                                onChange={(event) =>
                                  updateMember(
                                    index,
                                    "age",
                                    event.target.value
                                  )
                                }
                                disabled={isClosed}
                                className="input"
                              />
                              {errors[`member-${index}-age`] && (
                                <p className="error-text">
                                  {errors[`member-${index}-age`]}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor={`member-${index}-category`}
                                className="label"
                              >
                                Category{" "}
                                <span className="text-danger">*</span>
                              </label>
                              <select
                                id={`member-${index}-category`}
                                value={member.category}
                                onChange={(event) =>
                                  updateMember(
                                    index,
                                    "category",
                                    event.target.value
                                  )
                                }
                                disabled={isClosed}
                                className="input"
                              >
                                <option value="">Select category</option>
                                <option value="school">School</option>
                                <option value="college">College</option>
                                <option value="working_professional">
                                  Working professional
                                </option>
                              </select>
                              {errors[`member-${index}-category`] && (
                                <p className="error-text">
                                  {errors[`member-${index}-category`]}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {members.length < MAX_MEMBERS && (
                    <button
                      type="button"
                      onClick={addMember}
                      disabled={isClosed}
                      className="btn btn-secondary mt-4 w-full sm:w-auto"
                    >
                      + Add member ({members.length}/{MAX_MEMBERS})
                    </button>
                  )}
                  <p className="hint">
                    Maximum 4 members per team. A single participant is allowed.
                  </p>
                </section>

                {/* Step 3 */}
                <section className="card p-4 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 flex-none items-center justify-center border border-parchment/25 bg-page font-display text-sm font-bold text-gold-deep">
                      3
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-ink">
                        Payment
                      </h2>
                      <p className="mt-0.5 text-sm text-muted">
                        Pay the total fee via UPI, then enter your UTR /
                        transaction ID.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-md border border-parchment/20 bg-page p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wide text-subtle">
                          UPI ID
                        </p>
                        <p className="mt-1 break-all font-mono text-sm font-semibold text-ink">
                          {settings?.upi_id || FEST.tbd}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={copyUpiId}
                        disabled={!settings?.upi_id || isClosed}
                        className="btn btn-secondary w-full shrink-0 sm:w-auto"
                      >
                        {copied ? "Copied" : "Copy UPI ID"}
                      </button>
                    </div>
                    <p className="hint">
                      Pay{" "}
                      <span className="font-semibold text-ink">
                        {formatInr(totalFee)}
                      </span>{" "}
                      to this UPI ID using any UPI app.
                    </p>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="utr_number" className="label">
                      UTR / transaction ID{" "}
                      <span className="text-danger">*</span>
                    </label>
                    <input
                      id="utr_number"
                      type="text"
                      value={utr}
                      onChange={(event) => {
                        setUtr(event.target.value);
                        clearError("utr_number");
                      }}
                      disabled={isClosed}
                      placeholder="Enter the UTR from your payment app"
                      autoComplete="off"
                      className="input"
                    />
                    <p className="hint">
                      Minimum 6 characters. Each UTR can only be used once.
                    </p>
                    {errors.utr_number && (
                      <p className="error-text">{errors.utr_number}</p>
                    )}
                  </div>

                  <div className="mt-5">
                    <label htmlFor="screenshot" className="label">
                      Payment screenshot{" "}
                      <span className="font-normal text-subtle">
                        (optional)
                      </span>
                    </label>
                    <input
                      ref={fileInputRef}
                      id="screenshot"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      disabled={isClosed}
                      className="block w-full max-w-full cursor-pointer overflow-hidden text-ellipsis rounded-md border border-parchment/20 bg-surface text-sm text-muted file:mr-3 file:min-h-[44px] file:cursor-pointer file:border-0 file:border-r file:border-parchment/20 file:bg-page file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-ink hover:file:bg-parchment/10 disabled:cursor-not-allowed"
                    />
                    <p className="hint">JPG, PNG, or WebP · max 3 MB</p>
                    {errors.screenshot && (
                      <p className="error-text">{errors.screenshot}</p>
                    )}

                    {file && previewUrl && (
                      <div className="mt-3 rounded-md border border-parchment/20 bg-page p-3">
                        <img
                          src={previewUrl}
                          alt="Payment screenshot preview"
                          className="max-h-64 w-full rounded object-contain"
                        />
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <p className="min-w-0 break-all text-xs text-muted">
                            {file.name} ·{" "}
                            {(file.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                          <button
                            type="button"
                            onClick={removeFile}
                            disabled={isClosed}
                            className="btn btn-secondary px-3 text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {(errors.form || submitError) && (
                    <div
                      role="alert"
                      className="mt-5 border border-danger/30 bg-danger/[0.05] p-4 text-sm text-danger"
                    >
                      {submitError || errors.form}
                    </div>
                  )}

                  <div className="mt-6 rounded-md border border-parchment/20 bg-page p-4 lg:hidden">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">
                        {selectedQuizzes.length} quiz
                        {selectedQuizzes.length === 1 ? "" : "zes"} ·{" "}
                        {members.length} member{members.length === 1 ? "" : "s"}
                      </span>
                      <span className="font-display text-base font-bold text-ink">
                        {formatInr(totalFee)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isClosed || submitting || loading}
                    className="btn btn-primary mt-4 w-full px-8 lg:mt-6"
                  >
                    {submitting
                      ? "Submitting registration…"
                      : isClosed
                        ? "Registrations closed"
                        : "Submit registration"}
                  </button>
                </section>
              </div>

              <aside className="hidden lg:block">
                <div className="card sticky top-24 p-6">
                  <p className="section-eyebrow">Your selection</p>
                  {selectedQuizzes.length === 0 ? (
                    <p className="mt-3 text-sm text-muted">
                      No quizzes selected yet.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-parchment/15">
                      {selectedQuizzes.map((quiz) => (
                        <li
                          key={quiz.id}
                          className="flex items-start justify-between gap-3 py-3 first:pt-0"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink">
                              {quiz.title}
                            </p>
                            <p className="mt-0.5 text-xs text-subtle">
                              Day {quiz.quiz_day} · {quiz.slot_time || FEST.tbd}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-semibold text-ink">
                            {formatInr(quiz.fee_inr)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-parchment/20 pt-4 text-sm font-semibold text-ink">
                    <span>Total fee</span>
                    <span>{formatInr(totalFee)}</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-subtle">
                    Pay this amount via UPI and submit the UTR to reserve your
                    spot.
                  </p>
                </div>
              </aside>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default Register;

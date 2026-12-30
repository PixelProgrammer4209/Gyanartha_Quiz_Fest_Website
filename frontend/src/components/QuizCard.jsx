import React from "react";
import { Link } from "react-router-dom";
import { FEST, posterForQuiz } from "../data/placeholders";
import { formatInr } from "../lib/format";

const QuizCard = ({ quiz, registrationsOpen, index = 0 }) => {
  const quizOpen = Boolean(quiz.is_registration_open);
  const canRegister = quizOpen && Boolean(registrationsOpen);
  const figure = String(index + 1).padStart(2, "0");

  return (
    <article
      data-reveal
      style={{ "--reveal-delay": `${(index % 2) * 110}ms` }}
      className={`group card hover-lift relative flex flex-col overflow-hidden ${
        index % 2 === 1 ? "md:mt-12" : ""
      }`}
    >
      <div className="relative overflow-hidden border-b border-parchment/15 bg-ink">
        <img
          src={posterForQuiz(quiz)}
          alt={`${quiz.title || "Quiz"} poster`}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.035]"
        />
        <span className="absolute left-0 top-0 inline-flex items-center gap-2 bg-ivory px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-carbon">
          <span className="inline-block h-1.5 w-1.5 bg-gold" aria-hidden="true" />
          Fig. {figure}
        </span>
        <span
          className={`absolute right-0 top-0 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] ${
            quizOpen ? "bg-gold text-carbon" : "bg-ink text-ivory"
          }`}
        >
          {quizOpen ? "Open" : "Closed"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="pill pill-neutral">
            {FEST.slotLabel}: {quiz.slot_time || FEST.tbd}
          </span>
          <span className="pill pill-neutral">Day {quiz.quiz_day}</span>
        </div>

        <h3 className="hover-shift mt-4 break-words font-display text-[1.25rem] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[1.65rem]">
          {quiz.title || FEST.quizTitleFallback}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
          {quiz.description || FEST.quizDescriptionFallback}
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-parchment/15 pt-4 sm:grid-cols-3 sm:gap-3">
          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
              {FEST.feeLabel}
            </dt>
            <dd className="mt-1.5 break-words font-display text-sm font-semibold text-ink sm:text-base">
              {formatInr(quiz.fee_inr)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
              {FEST.prizeLabel}
            </dt>
            <dd className="mt-1.5 break-words font-display text-sm font-semibold text-ink sm:text-base">
              {quiz.prize_pool || FEST.tbd}
            </dd>
          </div>
          <div className="col-span-2 min-w-0 sm:col-span-1">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
              {FEST.quizmasterLabel}
            </dt>
            <dd className="mt-1.5 break-words font-display text-sm font-semibold text-ink sm:text-base">
              {quiz.quizmaster_name || FEST.tbd}
            </dd>
          </div>
        </dl>

        <div className="mt-6">
          {canRegister ? (
            <Link
              to={`/register?quiz=${quiz.id}`}
              className="btn btn-primary group/cta w-full justify-between"
            >
              <span>{FEST.registerCta}</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 group-hover/cta:translate-x-1"
              >
                →
              </span>
            </Link>
          ) : (
            <span
              className="btn btn-secondary w-full cursor-not-allowed opacity-60"
              aria-disabled="true"
            >
              {FEST.closedLabel}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default QuizCard;

import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../lib/api";
import { ASSETS, FEST } from "../data/placeholders";
import QuizCard from "../components/QuizCard";

const MARQUEE_ITEMS = [
  "2 days · 4 quizzes",
  "Teams of 1–4",
  "School · College · Professionals",
  "Spectator entry is free",
  "Multiple quizzes allowed",
  "Gyanartha Quiz Club · GEC Thrissur",
  "One stage for the curious",
];

const Home = () => {
  const [settings, setSettings] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [settingsData, quizzesData] = await Promise.all([
        api.getSettings(),
        api.getQuizzes(),
      ]);
      setSettings(settingsData);
      setQuizzes(quizzesData);
    } catch (err) {
      setError(err.message || FEST.loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (loading || error || !location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target) {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  }, [loading, error, location.hash]);

  const registrationsOpen = settings?.registrations_open === "true";

  const stepTitleWords = FEST.stepsTitle.split(" ");
  const stepTitleLast = stepTitleWords.pop();
  const stepTitleLead = stepTitleWords.join(" ");

  const scheduleTitleMatch = FEST.scheduleTitle.match(
    /^(.*?)(two days)(.*)$/i
  );

  return (
    <div>
      {/* ------------------------------------------------------------------
          HERO — editorial cover
      ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden border-b border-parchment/15 bg-page lg:flex lg:min-h-[calc(100svh-86px)] lg:items-center">
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 grid-lines lg:block"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -left-12 top-1/4 hidden select-none font-serif text-[24rem] italic leading-none text-ink/[0.035] xl:block"
          aria-hidden="true"
        >
          ?
        </span>

        <div className="container-page relative pb-14 pt-8 sm:pb-24 sm:pt-12 lg:pb-24 lg:pt-12">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-12">
            {/* Left column — headline & intro */}
            <div className="lg:col-span-6 xl:col-span-7">
              <h1
                className="font-display font-bold uppercase text-ink"
                data-reveal
                style={{ "--reveal-delay": "140ms" }}
              >
                <span className="block text-[clamp(2.95rem,13.6vw,4.75rem)] leading-[0.86] tracking-[-0.035em] sm:text-[clamp(3.25rem,8.5vw,5.25rem)] lg:text-[clamp(3.2rem,5.4vw,5.75rem)] lg:leading-[0.86]">
                  Gyanartha
                </span>
                <span className="mt-1 block text-[clamp(2.95rem,13.6vw,4.75rem)] leading-[0.86] tracking-[-0.035em] sm:mt-0 sm:text-[clamp(3.25rem,8.5vw,5.25rem)] lg:text-[clamp(3.2rem,5.4vw,5.75rem)] lg:leading-[0.86]">
                  Quiz Fest{" "}
                  <span className="mt-1 block font-serif text-[1.28em] font-normal italic normal-case leading-[0.86] tracking-[-0.02em] text-violet sm:mt-0 sm:inline sm:text-[1em]">
                    {FEST.year}
                  </span>
                </span>
              </h1>

              <div
                className="mt-8 max-w-xl sm:mt-8 lg:mt-9"
                data-reveal
                style={{ "--reveal-delay": "200ms" }}
              >
                <p className="font-display text-2xl font-medium leading-[1.16] tracking-tight text-ink sm:text-3xl lg:text-2xl lg:leading-snug">
                  {FEST.tagline}
                </p>
              </div>

              <div
                className="mt-10 flex flex-col gap-3.5 sm:mt-9 sm:flex-row sm:items-center sm:gap-3"
                data-reveal
                style={{ "--reveal-delay": "260ms" }}
              >
                <Link
                  to="/register"
                  className="btn btn-primary group min-h-[54px] w-full px-7 sm:min-h-[52px] sm:w-auto"
                >
                  {FEST.primaryCta}
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
                <a
                  href="#quizzes"
                  className="btn btn-secondary min-h-[54px] w-full px-7 sm:min-h-[52px] sm:w-auto"
                >
                  {FEST.secondaryCta}
                  <span aria-hidden="true">↓</span>
                </a>
              </div>

              <dl
                className="mt-12 grid max-w-xl grid-cols-2 border-t border-parchment/20 sm:mt-10"
                data-reveal
                style={{ "--reveal-delay": "320ms" }}
              >
                <div className="min-w-0 border-r border-parchment/15 py-5 pr-3 sm:py-4 sm:pr-5">
                  <dt className="editorial-label flex items-center gap-2 text-subtle">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5 flex-none text-gold-deep"
                      aria-hidden="true"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    <span>Dates</span>
                  </dt>
                  <dd className="mt-2 break-words font-display text-[15px] font-semibold leading-snug text-ink sm:text-base">
                    {settings?.fest_dates || FEST.defaultDates}
                  </dd>
                </div>
                <div className="min-w-0 py-5 pl-3 sm:py-4 sm:pl-5">
                  <dt className="editorial-label flex items-center gap-2 text-subtle">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5 flex-none text-gold-deep"
                      aria-hidden="true"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>Venue</span>
                  </dt>
                  <dd className="mt-2 break-words font-display text-[15px] font-semibold leading-snug text-ink sm:text-base">
                    {settings?.venue || FEST.defaultVenue}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right column — magazine / notice-board photo collage placeholders */}
            <div
              className="relative mx-auto mt-24 w-full max-w-md sm:mt-16 lg:col-span-6 lg:mt-0 lg:max-w-none xl:col-span-5"
              data-reveal="left"
              style={{ "--reveal-delay": "220ms" }}
              aria-label="Festival photo collage placeholders"
            >
              <div className="relative grid grid-cols-12 gap-3 pb-4 pt-2 sm:gap-4 sm:pb-6">
                {/* Decorative frame behind collage */}
                <div
                  className="pointer-events-none absolute inset-x-4 bottom-2 top-8 border border-sage/70 sm:inset-x-6"
                  aria-hidden="true"
                />

                {/* Photo 01 — main vertical feature */}
                <figure className="relative z-10 col-span-7 -rotate-2 border border-parchment/25 bg-surface p-2 shadow-hard transition-transform duration-500 ease-editorial hover:rotate-0 sm:p-2.5">
                  <span
                    className="absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 bg-gold/90"
                    aria-hidden="true"
                  />
                  {/* Replace this placeholder div with <img src="/assets/hero-1.jpg" alt="..." className="h-full w-full object-cover" /> */}
                  <div className="flex aspect-[3/4] w-full flex-col items-center justify-center border border-dashed border-parchment/25 bg-page px-3 text-center">
                    <span className="editorial-label text-subtle">Photo 01</span>
                    <span className="mt-1.5 font-serif text-sm italic text-muted">
                      Main stage shot
                    </span>
                  </div>
                  <figcaption className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
                    <span>Fig. 01</span>
                    <span>3:4</span>
                  </figcaption>
                </figure>

                {/* Stacked right-side frames */}
                <div className="relative z-20 col-span-5 flex flex-col justify-between gap-3 sm:gap-4">
                  {/* Photo 02 — upper right */}
                  <figure className="relative rotate-2 border border-parchment/25 bg-surface p-1.5 shadow-hard transition-transform duration-500 ease-editorial hover:rotate-0 sm:p-2">
                    <span
                      className="absolute -top-1.5 right-3 h-3 w-9 -rotate-6 bg-sage"
                      aria-hidden="true"
                    />
                    {/* Replace this placeholder div with <img src="/assets/hero-2.jpg" alt="..." className="h-full w-full object-cover" /> */}
                    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center border border-dashed border-parchment/25 bg-page px-2 text-center">
                      <span className="editorial-label text-subtle">Photo 02</span>
                      <span className="mt-1 font-serif text-xs italic text-muted">
                        Crowd / hall
                      </span>
                    </div>
                    <figcaption className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-subtle sm:text-[10px]">
                      Fig. 02
                    </figcaption>
                  </figure>

                  {/* Photo 03 — lower right */}
                  <figure className="relative -rotate-1 border border-parchment/25 bg-surface p-1.5 shadow-hard-gold transition-transform duration-500 ease-editorial hover:rotate-0 sm:p-2">
                    <span
                      className="absolute -top-1.5 left-3 h-3 w-9 rotate-3 bg-gold"
                      aria-hidden="true"
                    />
                    {/* Replace this placeholder div with <img src="/assets/hero-3.jpg" alt="..." className="h-full w-full object-cover" /> */}
                    <div className="flex aspect-square w-full flex-col items-center justify-center border border-dashed border-parchment/25 bg-page px-2 text-center">
                      <span className="editorial-label text-subtle">Photo 03</span>
                      <span className="mt-1 font-serif text-xs italic text-muted">
                        Final round
                      </span>
                    </div>
                    <figcaption className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-subtle sm:text-[10px]">
                      Fig. 03
                    </figcaption>
                  </figure>
                </div>

                {/* Small editorial stamp pinned below */}
                <div className="relative z-20 col-span-12 flex justify-end pr-2 sm:pr-4">
                  <span className="inline-flex rotate-1 items-center gap-2 border border-parchment/25 bg-ink px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory">
                    <span className="h-1.5 w-1.5 bg-gold" aria-hidden="true" />
                    GEC Thrissur · {FEST.year}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------
          QUIZZES
      ------------------------------------------------------------------ */}
      <section
        id="quizzes"
        className="relative scroll-mt-20 overflow-hidden bg-page py-14 sm:py-24 lg:py-28"
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 grid-lines lg:block"
          aria-hidden="true"
        />
        <div className="container-page relative">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8" data-reveal>
              <h2 className="headline-xl mt-5 max-w-3xl font-display font-bold uppercase text-ink">
                {scheduleTitleMatch ? (
                  <>
                    {scheduleTitleMatch[1]}
                    <span className="font-serif font-normal italic normal-case tracking-[-0.01em] text-violet">
                      {scheduleTitleMatch[2]}
                    </span>
                    {scheduleTitleMatch[3]}
                  </>
                ) : (
                  FEST.scheduleTitle
                )}
              </h2>
            </div>
            <p
              className="max-w-md text-sm leading-relaxed text-muted sm:text-base lg:col-span-4"
              data-reveal
              style={{ "--reveal-delay": "120ms" }}
            >
              {FEST.scheduleSubtitle}
            </p>
          </div>

          {loading && (
            <div
              className="mt-14 border-y border-parchment/20 py-16 text-center"
              data-reveal
            >
              <p className="font-serif text-3xl italic text-muted sm:text-4xl">
                {FEST.loading}
              </p>
            </div>
          )}

          {!loading && error && (
            <div
              className="mt-14 border border-danger/30 bg-danger/[0.04] p-6 sm:p-8"
              data-reveal
            >
              <p className="font-serif text-2xl italic text-danger sm:text-3xl">
                A small hiccup.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{error}</p>
              <button
                type="button"
                onClick={loadData}
                className="btn btn-secondary mt-5"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && quizzes.length === 0 && (
            <div
              className="mt-14 border-y border-parchment/20 py-16 text-center"
              data-reveal
            >
              <p className="font-serif text-3xl italic text-muted sm:text-4xl">
                {FEST.scheduleEmpty}
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            quizzes.length > 0 &&
            [1, 2].map((day) => {
              const dayQuizzes = quizzes.filter(
                (quiz) => Number(quiz.quiz_day) === day
              );
              if (dayQuizzes.length === 0) return null;

              return (
                <div key={day} className="mt-16 sm:mt-20">
                  <div
                    className="flex items-end gap-4 sm:gap-6"
                    data-reveal
                  >
                    
                    <div className="flex-1 border-b border-parchment/20 pb-3">
                      <h3 className="font-display text-lg font-bold uppercase tracking-[0.06em] text-ink sm:text-2xl">
                        {FEST.dayLabels[day]}
                      </h3>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-subtle">
                        {dayQuizzes.length}{" "}
                        {dayQuizzes.length === 1 ? "quiz" : "quizzes"} scheduled
                      </p>
                    </div>
                  </div>
                  <div className="mt-8 grid gap-7 md:grid-cols-2 md:items-start md:gap-8 lg:gap-10">
                    {dayQuizzes.map((quiz, index) => (
                      <QuizCard
                        key={quiz.id}
                        quiz={quiz}
                        registrationsOpen={registrationsOpen}
                        index={index}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* ------------------------------------------------------------------
          REGISTRATION GUIDE — editorial index
      ------------------------------------------------------------------ */}
      <section
        id="guide"
        className="relative scroll-mt-20 border-y border-parchment/15 bg-page py-14 sm:py-24 lg:py-28"
      >
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8" data-reveal>
              <p className="section-eyebrow">How to register</p>
              <h2 className="headline-xl mt-5 max-w-3xl font-display font-bold uppercase text-ink">
                {stepTitleLead}{" "}
                <span className="font-serif font-normal italic normal-case tracking-[-0.01em] text-violet">
                  {stepTitleLast}
                </span>
              </h2>
            </div>
            <p
              className="max-w-md text-sm leading-relaxed text-muted sm:text-base lg:col-span-4"
              data-reveal
              style={{ "--reveal-delay": "120ms" }}
            >
              {FEST.stepsSubtitle}
            </p>
          </div>

          <ol className="mt-12 grid gap-5 sm:mt-14 md:grid-cols-3 lg:gap-6">
            {FEST.steps.map((step, index) => (
              <li
                key={step.number}
                data-reveal
                style={{ "--reveal-delay": `${index * 90}ms` }}
                className="group card hover-lift flex flex-col p-6 sm:p-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-4xl font-bold leading-none tracking-tight text-gold-deep sm:text-5xl">
                    {String(step.number).padStart(2, "0")}
                  </span>
                  <span
                    className="h-0.5 w-10 bg-gold transition-all duration-300 group-hover:w-14"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------------
          ABOUT US — gold closing band
      ------------------------------------------------------------------ */}
      <section
        id="about-us"
        className="relative scroll-mt-20 overflow-hidden border-t border-ink/15 bg-gold"
      >
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-carbon/15 sm:h-[26rem] sm:w-[26rem]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-10 right-4 select-none font-serif text-[9rem] italic leading-none text-carbon/10 sm:-bottom-14 sm:right-6 sm:text-[14rem] lg:text-[18rem]"
          aria-hidden="true"
        >
          ?
        </span>

        <div className="container-page relative grid gap-8 py-14 sm:py-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8" data-reveal>
            <p className="editorial-label text-carbon/70">About us</p>
            <p className="mt-4 font-display text-[clamp(1.85rem,5.2vw,4.75rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em] text-carbon sm:mt-5 lg:leading-[0.9]">
              The club behind the{" "}
              <span className="font-serif font-normal italic normal-case">
                questions
              </span>
              .
            </p>
          </div>
          <div
            className="lg:col-span-4 lg:justify-self-end"
            data-reveal
            style={{ "--reveal-delay": "120ms" }}
          >
            <p className="max-w-sm text-sm leading-relaxed text-carbon/75">
              Gyanartha Quiz Club is the quiz community of Government
              Engineering College, Thrissur — a group of students who love
              asking better questions. Every year we host Gyanartha Quiz Fest,
              bringing together curious minds from schools, colleges and the
              working world.
            </p>
            <Link
              to="/register"
              className="btn mt-6 min-h-[52px] w-full border-carbon bg-carbon px-7 text-gold hover:bg-ivory hover:text-carbon sm:w-auto"
            >
              {FEST.primaryCta}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Fixed bottom marquee (desktop & mobile) */}
      <div
        className="marquee fixed inset-x-0 bottom-0 z-30 border-t border-ivory/15 bg-ink pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 text-ivory sm:py-5"
        aria-label="Festival highlights"
      >
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex flex-none items-center"
              aria-hidden={copy === 1 ? "true" : undefined}
            >
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${copy}-${item}`}
                  className="flex items-center whitespace-nowrap px-6 font-display text-xs font-semibold uppercase tracking-[0.2em] sm:text-[13px]"
                >
                  {item}
                  <span
                    className="ml-6 inline-block h-1.5 w-1.5 rotate-45 bg-gold"
                    aria-hidden="true"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;

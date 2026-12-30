import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ASSETS, FEST } from "../data/placeholders";

const NAV_LINKS = [
  { to: "/#quizzes", label: "Quizzes" },
  { to: "/#guide", label: "How to Register" },
  { to: "/#about-us", label: "About" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-parchment/15 bg-page">
      <div className="container-page flex min-h-[64px] items-center justify-between gap-3 md:min-h-[78px] lg:min-h-[86px]">
        <Link
          to="/"
          className="group flex min-h-[44px] flex-none items-center focus:outline-none md:min-h-[56px]"
          aria-label={`${FEST.name} ${FEST.year} — home`}
        >
          <img
            src={ASSETS.logo}
            alt={`${FEST.name} logo`}
            className="h-10 w-10 flex-none object-contain sm:h-11 sm:w-11 md:h-14 md:w-14 lg:h-16 lg:w-16"
            width="64"
            height="64"
          />
        </Link>

        <nav
          className="hidden items-center gap-6 md:flex lg:gap-8"
          aria-label="Primary"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="link-underline inline-flex min-h-[44px] items-center whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/80 transition-colors duration-200 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
          <span className="h-5 w-px bg-parchment/20" aria-hidden="true" />
          <Link
            to="/register"
            className="btn btn-primary min-h-[44px] whitespace-nowrap px-5"
          >
            Register
            <span aria-hidden="true">↗</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/register"
            className="btn btn-primary min-h-[42px] px-3.5 text-[11px]"
          >
            Register
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-11 w-11 flex-none items-center justify-center border border-parchment/25 text-ink transition-colors duration-200 hover:bg-parchment hover:text-page"
          >
            <span className="sr-only">
              {menuOpen ? "Close menu" : "Open menu"}
            </span>
            <span className="flex w-5 flex-col gap-[5px]" aria-hidden="true">
              <span
                className={`h-px w-full bg-current transition-transform duration-300 ${
                  menuOpen ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-px w-full bg-current transition-opacity duration-200 ${
                  menuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`h-px w-full bg-current transition-transform duration-300 ${
                  menuOpen ? "-translate-y-[6px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <>
          <div
            className="fixed inset-x-0 bottom-0 top-[64px] z-30 bg-carbon/35 md:hidden"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-menu"
            className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-64px)] overflow-y-auto border-b border-parchment/20 bg-page md:hidden"
          >
            <nav
              className="container-page flex flex-col pb-6 pt-2"
              aria-label="Mobile"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-parchment/15 py-4 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="btn btn-primary mt-5 w-full"
              >
                Register your team ↗
              </Link>
            </nav>
          </div>
        </>
      )}
    </header>
  );
};

export default Navbar;

import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const CursorAccent = () => {
  const dotRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || reducedMotion) return;

    const dot = dotRef.current;
    if (!dot) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let frame;

    const render = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;
      dot.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      frame = window.requestAnimationFrame(render);
    };

    const handleMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      dot.classList.add("is-active");
      const interactive =
        event.target?.closest &&
        event.target.closest(
          "a, button, [role='button'], [role='checkbox'], label, summary"
        );
      dot.classList.toggle("is-hover", Boolean(interactive));
    };

    const handleLeave = () => dot.classList.remove("is-active");

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    frame = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={dotRef} className="cursor-dot" aria-hidden="true" />;
};

const SiteLayout = ({ children }) => {
  const location = useLocation();
  const hasMobileRegisterBar = location.pathname === "/";
  const showFooter = location.pathname === "/";

  // Subtle entrance reveals for any element marked with data-reveal.
  // Re-scans on route change and whenever async content (e.g. quiz cards) mounts.
  useLayoutEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    const root = document.documentElement;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const revealAll = () => {
      document
        .querySelectorAll("[data-reveal]:not(.is-visible)")
        .forEach((node) => node.classList.add("is-visible"));
    };

    if (reducedMotion) {
      revealAll();
      return () => root.classList.remove("reveal-ready");
    }

    root.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    const observeAll = () => {
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      document
        .querySelectorAll("[data-reveal]:not(.is-visible)")
        .forEach((node) => {
          const rect = node.getBoundingClientRect();
          const inView = rect.top < viewportHeight * 0.96 && rect.bottom > 0;
          if (inView) {
            // Reveal initial-viewport content synchronously so it is never
            // hidden during first paint / screenshot capture.
            node.classList.add("is-visible");
            observer.unobserve(node);
          } else {
            observer.observe(node);
          }
        });
    };

    observeAll();

    const mutationObserver = new MutationObserver(observeAll);
    const main = document.querySelector("main") || document.body;
    mutationObserver.observe(main, { childList: true, subtree: true });
    window.addEventListener("resize", observeAll, { passive: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", observeAll);
      root.classList.remove("reveal-ready");
    };
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-page">
      <CursorAccent />
      <div id="top" />
      <Navbar />
      <main className="flex-1">{children}</main>
      {showFooter && (
        <div
          className={
            hasMobileRegisterBar
              ? "pb-[calc(3.75rem+env(safe-area-inset-bottom))] sm:pb-[64px]"
              : ""
          }
        >
          <Footer />
        </div>
      )}
    </div>
  );
};

export default SiteLayout;

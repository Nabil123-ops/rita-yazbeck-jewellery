import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import { useI18n } from "@/lib/i18n";

const INTRO_MS = 6000;

// The intro runs in the initial HTML so a slow script cannot hold the screen open.
export function Loader() {
  const { t } = useI18n();
  const [visit, setVisit] = useState(0);
  const [show, setShow] = useState(true);
  const navigating = useRouterState({ select: (state) => state.isLoading });

  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      // Restart even if the browser cached the page halfway through the spin.
      setVisit((previous) => previous + 1);
      setShow(true);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  useEffect(() => {
    if (!show) return;
    const dismiss = () => setShow(false);
    // Fallback if the animation finishes before React attaches its listeners.
    const timeout = window.setTimeout(dismiss, INTRO_MS + 250);
    window.addEventListener("keydown", dismiss);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", dismiss);
    };
  }, [show, visit]);

  if (!show) return navigating ? <div className="route-progress" aria-hidden="true" /> : null;

  return (
    <div
      key={visit}
      className="jewel-intro"
      style={{ "--intro-time": `${INTRO_MS}ms` } as CSSProperties}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setShow(false);
      }}
    >
      {/* Native checked state lets a tap dismiss the intro before hydration. */}
      <input
        type="checkbox"
        aria-label={t("skipIntro")}
        className="intro-skip"
        onChange={() => setShow(false)}
      />
      <div className="jewel-orbit" aria-hidden="true">
        <div className="intro-emblem">
          {/* Two outward-facing copies keep the initials legible on both sides. */}
          {[0, 1].map((side) => (
            <span className="emblem-face" key={side}>
              <img
                src="/editorial/ry-emblem.webp"
                alt=""
                width="294"
                height="240"
                fetchPriority="high"
              />
            </span>
          ))}
        </div>
      </div>
      <img
        className="intro-name"
        src="/editorial/ry-wordmark.webp"
        alt="Rita Yazbeck Jewellery"
        width="608"
        height="112"
        fetchPriority="high"
      />
      <div className="intro-bottom">
        <span role="status">{t("loading")}</span>
        <span className="intro-meter" aria-hidden="true">
          <span />
        </span>
        <span className="intro-hint" aria-hidden="true">
          {t("skipIntro")}
        </span>
      </div>
    </div>
  );
}

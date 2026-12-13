import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

// Keep the opening sequence in the initial HTML. The CSS exit works even before hydration.
export function Loader() {
  const { t } = useI18n();
  const [show, setShow] = useState(true);
  const navigating = useRouterState({ select: (state) => state.isLoading });

  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setShow(true);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  useEffect(() => {
    if (!show) return;
    const dismiss = () => setShow(false);
    // Animation events can finish before React attaches its listeners.
    const timeout = window.setTimeout(dismiss, 2200);
    window.addEventListener("keydown", dismiss);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", dismiss);
    };
  }, [show]);

  if (!show) return navigating ? <div className="route-progress" aria-hidden="true" /> : null;

  return (
    <div
      className="jewel-intro"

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
      <span className="jewel-orbit" aria-hidden="true">
        <picture>
          <source
            media="(prefers-reduced-motion: reduce)"
            srcSet="/editorial/solitaire-still.webp"
          />
          <img
            src="/editorial/solitaire.webp"
            alt=""
            width="216"
            height="216"
            fetchPriority="high"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
        </picture>
        <span className="jewel-glint" />
      </span>
      <span className="intro-name" dir="ltr">
        Rita Yazbeck<small>Jewellery</small>
      </span>
      <span className="intro-meter" aria-hidden="true" />
    </div>
  );
}

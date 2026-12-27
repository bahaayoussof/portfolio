import { useCallback, useEffect, useRef, useState } from "react";
import { IconArrowUpRight, IconBrandGithub, IconDownload } from "@tabler/icons-react";
import homeDark from "../../assets/nuqta/home-dark.webp";
import homeLight from "../../assets/nuqta/home-light.webp";
import { latestApk, RELEASES_PAGE } from "./nuqtaDownload";
import { WORDMARK } from "./nuqtaWordmark";
import "./NuqtaStage.scss";

/** The app's own screens, built by nuqta-demo/. Nothing of it loads before the first tap. */
const APP_URL = "/nuqta/try/index.html";
/** The app lays itself out at this width, then is scaled to the phone drawn here. */
const APP_WIDTH = 376;
const OPEN_TIMEOUT_MS = 20_000;

type Step = "closed" | "opening" | "open" | "failed";

const siteTheme = () =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

/** The APK once it is known: a press then downloads it. Until then, the page that holds it. */
const Links = ({ apk }: { apk: string | null }) => (
  <div className="btns">
    <a
      className="b1"
      href={apk ?? RELEASES_PAGE}
      {...(apk ? {} : { target: "_blank", rel: "noopener noreferrer" })}
    >
      <IconDownload size={18} />
      <span>Download APK</span>
    </a>
    <a
      className="b2"
      href="https://nuqta.bahaa.qzz.io/"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span>Website</span>
      <IconArrowUpRight size={18} />
    </a>
    <a
      className="b2"
      href="https://github.com/bahaayoussof/Nuqta"
      target="_blank"
      rel="noopener noreferrer"
    >
      <IconBrandGithub size={18} />
      <span>Repository</span>
    </a>
  </div>
);

const Made = () => (
  <p className="made">
    Arabic and English, light and dark. Built with React Native, Expo, TypeScript and
    SQLite.
  </p>
);

const NuqtaStage = () => {
  const [step, setStep] = useState<Step>("closed");
  // Each run is a new page of the app, so starting over brings the first records back.
  const [run, setRun] = useState({ id: 0, src: "" });
  const screen = useRef<HTMLDivElement>(null);
  const app = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [apk, setApk] = useState<string | null>(null);

  const open = useCallback(() => {
    setRun(({ id }) => ({ id: id + 1, src: `${APP_URL}#${siteTheme()}` }));
    setStep("opening");
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!app.current || e.source !== app.current.contentWindow) return;
      if (e.data?.nuqta !== "ready") return;
      setStep("open");
      app.current.focus({ preventScroll: true });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (step !== "opening") return;
    const timer = window.setTimeout(() => setStep("failed"), OPEN_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [step, run]);

  // Asked once, when the section comes near: most of the page needs nothing from GitHub.
  useEffect(() => {
    if (!stage.current) return;
    const asking = new AbortController();
    const observer = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        void latestApk(asking.signal).then((url) => {
          if (!asking.signal.aborted) setApk(url);
        });
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      asking.abort();
    };
  }, []);

  // The app follows the site's theme until the visitor picks one inside it.
  useEffect(() => {
    const observer = new MutationObserver(() =>
      app.current?.contentWindow?.postMessage(
        { theme: siteTheme() },
        window.location.origin,
      ),
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth)
        el.style.setProperty("--fit", String(el.clientWidth / APP_WIDTH));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="nqs" ref={stage}>
      <div className="glow" />
      <svg className="wm" viewBox="38 38 294.72 177.17" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d={WORDMARK} />
      </svg>

      <div className="two">
        <div className="side">
          <div className="id">
            <svg className="mark" viewBox="230 210 602 560" aria-hidden="true">
              <path
                d="M 726.2 451.3 A 215 215 0 1 1 335.9 346.7"
                fill="none"
                stroke="currentColor"
                strokeWidth="112"
                strokeLinecap="round"
              />
              <circle cx="512" cy="330" r="72" fill="#22C55E" />
            </svg>
            <span>Nuqta</span>
            <em>Android app</em>
          </div>
          <h2>Know who gave what.</h2>
          <p className="what">
            In Egypt, guests give cash at weddings and births. It is called nuqta, and it
            is returned at their own occasions. This app keeps the record.
          </p>

          <div className="now" aria-live="polite">
            {step === "open" ? (
              <p>
                <b>Add a gift and watch the balances change.</b>{" "}
                <button type="button" onClick={open}>
                  Start over
                </button>
              </p>
            ) : step === "failed" ? (
              <p>
                <b>The app didn&apos;t open.</b>{" "}
                <button type="button" onClick={open}>
                  Try again
                </button>
              </p>
            ) : (
              <p>
                <b>These are the app&apos;s real screens.</b> Tap the phone to use them.
                The names are made up and nothing is saved.
              </p>
            )}
          </div>
          <Links apk={apk} />
          <Made />
        </div>

        <div className="ph" role="group" aria-label="Nuqta demo you can use">
          <i className="key k1" />
          <i className="key k2" />
          <div className="glass" ref={screen}>
            {(step === "opening" || step === "open") && (
              <iframe
                key={run.id}
                ref={app}
                src={run.src}
                title="Nuqta, the app itself with made-up names"
                width={APP_WIDTH}
              />
            )}
            {step !== "open" && (
              <button
                type="button"
                className="start"
                onClick={open}
                disabled={step === "opening"}
              >
                <img
                  className="on-dark"
                  src={homeDark}
                  alt=""
                  width={752}
                  height={1564}
                  loading="lazy"
                  decoding="async"
                />
                <img
                  className="on-light"
                  src={homeLight}
                  alt=""
                  width={752}
                  height={1564}
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  {step === "opening"
                    ? "Opening the app"
                    : step === "failed"
                      ? "Try again"
                      : "Tap to use the app"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="end">
        <Links apk={apk} />
        <Made />
      </div>
    </div>
  );
};

export default NuqtaStage;

import { JSDOM, VirtualConsole } from "jsdom";
import { readFileSync } from "node:fs";
const built = (f) =>
  readFileSync(new URL(`../../public/nuqta/try/${f}`, import.meta.url), "utf8");
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/**
 * Opens the built demo in jsdom. No layout there: every box reports the size of the phone, or
 * nothing while its tab is hidden, as in a browser.
 */
export const open = async ({ light = false, w: W = 390, h: H = 812 } = {}) => {
  const js = built("app.js");
  const html = built("index.html")
    .replace(/<script type="module"[^>]*><\/script>/, "")
    .replace(/<link rel="stylesheet"[^>]*>/, "");
  const vc = new VirtualConsole();
  const errs = [];
  vc.on("jsdomError", (e) => {
    if (!/Not implemented/.test(e.message))
      errs.push(String(e.detail?.stack ?? e.stack ?? e.message).slice(0, 700));
  });
  vc.on("error", (...a) =>
    errs.push("console.error " + a.map(String).join(" ").slice(0, 500)),
  );
  vc.on("warn", (...a) => errs.push("warn " + a.map(String).join(" ").slice(0, 300)));
  const d = new JSDOM(html, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    url: "https://x.test/" + (light ? "#light" : ""),
    virtualConsole: vc,
    beforeParse(w) {
      w.matchMedia = () => ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
      });
      w.__ro = new Set();
      w.ResizeObserver = class {
        constructor(f) {
          this.f = f;
          this.els = new Set();
          w.__ro.add(this);
        }
        observe(el) {
          this.els.add(el);
          setTimeout(
            () =>
              this.f(
                [
                  {
                    target: el,
                    contentRect: { width: el.offsetWidth, height: el.offsetHeight },
                  },
                ],
                this,
              ),
            0,
          );
        }
        unobserve(el) {
          this.els.delete(el);
        }
        disconnect() {
          this.els.clear();
        }
      };
      w.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
      const set = w.Element.prototype.setAttribute;
      w.Element.prototype.setAttribute = function (k, v) {
        if (/NaN/.test(String(v))) errs.push(`${this.tagName} ${k} is ${v}`);
        return set.call(this, k, v);
      };
      w.scrollTo = () => {};
      w.Element.prototype.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.requestIdleCallback = (f) => setTimeout(f, 1);
      w.cancelIdleCallback = clearTimeout;
      w.innerWidth = W;
      w.innerHeight = H;
      w.TextEncoder ??= TextEncoder;
      const P = w.HTMLElement.prototype;
      const hidden = (e) => !!e.closest('[style*="display: none"]');
      /** A browser measures every box again when its tab is hidden or shown. */
      w.__measure = () => {
        for (const ro of w.__ro)
          if (ro.els.size)
            ro.f(
              [...ro.els].map((el) => ({
                target: el,
                contentRect: { width: el.offsetWidth, height: el.offsetHeight },
              })),
              ro,
            );
      };
      for (const [k, v, b] of [
        ["offsetWidth", W, "width"],
        ["offsetHeight", H, "height"],
        ["clientWidth", W, "width"],
        ["clientHeight", H, "height"],
        ["scrollHeight", H, "height"],
      ])
        Object.defineProperty(P, k, {
          configurable: true,
          get() {
            if (hidden(this)) return 0;
            return this.__box ? Math.round(this.__box[b]) : v;
          },
        });
      P.getBoundingClientRect = function () {
        const b = hidden(this)
          ? { left: 0, top: 0, width: 0, height: 0 }
          : (this.__box ?? { left: 0, top: 0, width: W, height: H });
        return {
          x: b.left,
          y: b.top,
          left: b.left,
          top: b.top,
          width: b.width,
          height: b.height,
          right: b.left + b.width,
          bottom: b.top + b.height,
        };
      };
      w.visualViewport = {
        width: W,
        height: H,
        scale: 1,
        addEventListener() {},
        removeEventListener() {},
      };
    },
  });
  const s = d.window.document.createElement("script");
  s.textContent = js.replace(/import\.meta/g, "({})");
  d.window.document.body.appendChild(s);
  await wait(900);
  return { w: d.window, doc: d.window.document, errs, dom: d };
};

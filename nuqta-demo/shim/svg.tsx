// react-native-svg's elements as plain SVG: the browser draws them itself.
import {
  createContext,
  createElement,
  useContext,
  useId,
  type CSSProperties,
} from "react";
import { StyleSheet } from "react-native";

const skip = new Set([
  "accessible",
  "accessibilityLabel",
  "accessibilityRole",
  "accessibilityElementsHidden",
  "importantForAccessibility",
  "pointerEvents",
  "testID",
  "style",
]);
/** An id belongs to its own drawing on the phone; a web page has one set for all of them. */
const Scope = createContext("");

const make = (tag: string) => {
  const El = ({ children, ...p }: any) => {
    const outer = useContext(Scope);
    const own = useId().replace(/\W/g, "");
    const scope = outer || own;
    const out: Record<string, unknown> = {};
    for (const k in p) {
      const v = p[k];
      if (skip.has(k) || v === undefined) continue;
      // A card in a hidden tab is 0 wide, and a gradient worked out from that is not a number.
      if (Number.isNaN(v)) continue;
      if (k === "id") out.id = scope + v;
      else if (typeof v === "string" && v.includes("url(#"))
        out[k] = v.replace(/url\(#/g, `url(#${scope}`);
      else if (k === "href" && typeof v === "object") out.href = v?.uri;
      else out[k] = v;
    }
    if (tag === "g" && (p.x || p.y)) {
      // A group has no x and y on the web.
      delete out.x;
      delete out.y;
      out.transform = `translate(${p.x ?? 0} ${p.y ?? 0})${p.transform ? ` ${p.transform}` : ""}`;
    }
    if (tag === "svg") {
      const flat = (StyleSheet.flatten(p.style) ?? {}) as CSSProperties;
      out.style = {
        display: "block",
        flexShrink: 0,
        overflow: "hidden",
        ...flat,
        ...(p.pointerEvents ? { pointerEvents: p.pointerEvents } : {}),
      };
      if (p.accessibilityLabel) {
        out.role = "img";
        out["aria-label"] = p.accessibilityLabel;
      } else out["aria-hidden"] = true;
      return (
        <Scope.Provider value={scope}>{createElement(tag, out, children)}</Scope.Provider>
      );
    }
    return createElement(tag, out, children);
  };
  El.displayName = tag;
  return El;
};
export const Svg = make("svg"),
  Path = make("path"),
  G = make("g"),
  Defs = make("defs"),
  Stop = make("stop"),
  Rect = make("rect"),
  Line = make("line"),
  Circle = make("circle"),
  Ellipse = make("ellipse"),
  LinearGradient = make("linearGradient"),
  RadialGradient = make("radialGradient"),
  Text = make("text"),
  ClipPath = make("clipPath"),
  Mask = make("mask"),
  TSpan = make("tspan"),
  Polygon = make("polygon"),
  Polyline = make("polyline"),
  Image = make("image");
export default Svg;

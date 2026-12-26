import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const q = at("./shim/quiet.ts");
const swap = {
  "react-native": "./shim/react-native.ts",
  "expo-router": "./shim/router.tsx",
  "expo-router/tabs": "./shim/router.tsx",
  "react-native-safe-area-context": "./shim/safe-area.tsx",
  "@react-native-async-storage/async-storage": "./shim/async-storage.ts",
  "@/services/db/localStore": "./shim/localStore.ts",
  "@/services/backup/backupService": "./shim/backupService.ts",
  "@/services/backup/deviceState": "./shim/deviceState.ts",
  "@/services/sheetExport/sheetExportService": "./shim/sheetExportService.ts",
};
const silent = [
  "@/features/updates/UpdateBanner",
  "@/features/updates/ApkUpdateCard",
  "@/services/diagnostics/sentry",
  "@/services/backup/connectivity",
  "@/services/support/supportSender",
  "expo-crypto",
  "expo-status-bar",
  "expo-splash-screen",
  "expo-constants",
  "expo-clipboard",
  "expo-image-picker",
  "expo-localization",
  "expo-file-system",
  "expo-file-system/legacy",
  "expo-updates",
  "expo-sqlite",
  "expo-sharing",
  "expo-mail-composer",
  "expo-secure-store",
  "./apkUpdate",
  "@sentry/react-native",
];
const exact = (s) => new RegExp("^" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
const { nuqta } = JSON.parse(readFileSync(at("./package.json"), "utf8"));
/** The Arabic interface's font. The site's Nuqta page already serves it. */
const fonts = [
  ["Regular", "400"],
  ["Medium", "500"],
  ["Bold", "600 700"],
]
  .map(
    ([file, weight]) =>
      `@font-face{font-family:Tajawal;src:url(../assets/Tajawal-${file}.woff2) format("woff2");font-weight:${weight};font-display:swap}`,
  )
  .join("");

const libraryEdits = [
  {
    // At its end a list keeps the wheel and the finger, so the page behind stays still.
    file: "react-native-web/dist/exports/ScrollView/index.js",
    from: 'overflowY: "auto"',
    to: 'overflowY: "auto", overscrollBehaviorY: "contain"',
  },
  {
    // Animations always run in the browser here, so there is nothing to warn about.
    file: "react-native-web/dist/vendor/react-native/Animated/NativeAnimatedHelper.js",
    from: "_warnedMissingNativeAnimated = false",
    to: "_warnedMissingNativeAnimated = true",
  },
];

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      // The library's own code, for a phone that sits inside a page.
      name: "inside-a-page",
      enforce: "pre",
      transform(code, id) {
        const edit = libraryEdits.find(({ file }) => id.split("?")[0].endsWith(file));
        if (!edit) return null;
        if (!code.includes(edit.from)) this.error(`${edit.file} has changed`);
        return code.replace(edit.from, edit.to);
      },
    },
    {
      // React Native reads `flex: 0` as "the size of the content"; CSS reads it as zero wide.
      name: "flex-zero",
      enforce: "pre",
      transform: (code, id) =>
        id.includes("/app/components/")
          ? code.replace(/\bflex: 0,/g, "flexGrow: 0, flexShrink: 0, flexBasis: 'auto',")
          : null,
    },
    {
      // The demo carries no contact address: the policy points to the app's page instead.
      name: "no-contact",
      enforce: "pre",
      transform: (code, id) =>
        id.endsWith("privacyPolicy.ts")
          ? code
              .replace(/\\n(Email|البريد الإلكتروني): \[[^\]]+\]\(mailto:[^)]+\)/g, "")
              .replace(/ addressed to [\w.]+@[\w.]+\w/g, " addressed to us")
              .replace(/ برسالة موجهة إلى [\w.]+@[\w.]+\w/g, " برسالة موجهة لنا")
              .replace(/[\w.]+@gmail\.com/g, "bahaa.qzz.io/nuqta")
          : null,
      generateBundle(_, files) {
        for (const f of Object.values(files)) {
          const text = f.type === "chunk" ? f.code : String(f.source);
          if (/[\w.]+@(gmail|outlook|hotmail|yahoo)\./.test(text))
            this.error(`${f.fileName} still holds an address`);
        }
      },
    },
    {
      name: "page",
      transformIndexHtml: {
        order: "post",
        handler: (html) =>
          html.replace(
            "</head>",
            `<meta name="nuqta-commit" content="${nuqta.commit}">\n<style>${fonts}</style>\n</head>`,
          ),
      },
    },
  ],
  define: {
    global: "globalThis",
    __DEV__: "false",
    "process.env.NODE_ENV": '"production"',
    "process.env.EXPO_OS": '"web"',
  },
  resolve: {
    extensions: [".web.js", ".web.tsx", ".web.ts", ".tsx", ".ts", ".mjs", ".js", ".json"],
    alias: [
      ...Object.entries(swap).map(([k, v]) => ({ find: exact(k), replacement: at(v) })),
      ...silent.map((k) => ({ find: exact(k), replacement: q })),
      { find: /^(\.\.\/)+modules\/app-updater$/, replacement: q },
      { find: /^react-native-svg$/, replacement: at("./shim/svg.tsx") },
      { find: /^libphonenumber-js\/max$/, replacement: "libphonenumber-js/mobile" },
      { find: /^@\//, replacement: at("./app/") },
    ],
  },
  build: {
    outDir: "../public/nuqta/try",
    emptyOutDir: true,
    chunkSizeWarningLimit: 5000,
    modulePreload: false,
    // One name per file: a rebuild replaces it, and the server revalidates files in public/.
    rolldownOptions: {
      output: { entryFileNames: "app.js", assetFileNames: "app[extname]" },
    },
  },
});

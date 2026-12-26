import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { useTranslation } from "react-i18next";
import { View, systemScheme } from "react-native";
import AppLayout from "./app/app/(app)/_layout";
import { PreferencesGate } from "./app/features/settings/PreferencesGate";
import "./app/i18n";
import { speak } from "./shim/localStore";
import "./phone.css";

const client = new QueryClient();
const Note = () => {
  const [on, setOn] = useState(0);
  useEffect(() => {
    let t = 0;
    const show = () => {
      setOn(1);
      clearTimeout(t);
      t = window.setTimeout(() => setOn(0), 2600);
    };
    window.addEventListener("demo-note", show);
    return () => window.removeEventListener("demo-note", show);
  }, []);
  return (
    <div id="note" role="status" data-on={on}>
      {on ? "This step works in the app on your phone, not in this demo." : ""}
    </div>
  );
};
const Demo = () => {
  const { i18n } = useTranslation();
  const dir = i18n.dir();
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
    speak(i18n.language);
    void client.invalidateQueries();
  }, [dir, i18n.language]);
  return (
    <QueryClientProvider client={client}>
      <PreferencesGate>
        <View dir={dir} style={{ flex: 1 }}>
          <AppLayout />
        </View>
      </PreferencesGate>
      <Note />
    </QueryClientProvider>
  );
};
// The page around the phone says which theme "System" means.
systemScheme(document.documentElement.dataset.system === "light" ? "light" : "dark");
window.addEventListener("message", (e) => {
  if (
    e.source === window.parent &&
    (e.data?.theme === "light" || e.data?.theme === "dark")
  )
    systemScheme(e.data.theme);
});
createRoot(document.getElementById("root")!).render(<Demo />);
window.parent?.postMessage({ nuqta: "ready" }, "*");

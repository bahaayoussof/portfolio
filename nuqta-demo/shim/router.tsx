// A small stand-in for expo-router's stack and tabs. The routes are the app's own files.
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react";
import { View } from "react-native";
import { demoNote } from "./note";
import TabsLayout from "../app/app/(app)/(tabs)/_layout";
import Home from "../app/app/(app)/(tabs)/index";
import Persons from "../app/app/(app)/(tabs)/persons";
import Occasions from "../app/app/(app)/(tabs)/occasions";
import Transactions from "../app/app/(app)/(tabs)/transactions";
import Settings from "../app/app/(app)/(tabs)/settings";
import PersonNew from "../app/app/(app)/person/new";
import PersonEdit from "../app/app/(app)/person/[id]/edit";
import PersonPage from "../app/app/(app)/person/[id]/index";
import OccasionNew from "../app/app/(app)/occasion/new";
import OccasionEdit from "../app/app/(app)/occasion/[id]/edit";
import OccasionPage from "../app/app/(app)/occasion/[id]/index";
import TransactionNew from "../app/app/(app)/transaction/new";
import TransactionEdit from "../app/app/(app)/transaction/[id]/edit";
import TransactionPage from "../app/app/(app)/transaction/[id]/index";
import Account from "../app/app/(app)/backup";
import About from "../app/app/(app)/about";
import Privacy from "../app/app/(app)/privacy";
import Support from "../app/app/(app)/support";

const TABS: Record<string, ComponentType> = {
  index: Home,
  persons: Persons,
  occasions: Occasions,
  transactions: Transactions,
  settings: Settings,
};
const PAGES: [RegExp, ComponentType][] = [
  [/^\/person\/new$/, PersonNew],
  [/^\/person\/([^/]+)\/edit$/, PersonEdit],
  [/^\/person\/([^/]+)$/, PersonPage],
  [/^\/occasion\/new$/, OccasionNew],
  [/^\/occasion\/([^/]+)\/edit$/, OccasionEdit],
  [/^\/occasion\/([^/]+)$/, OccasionPage],
  [/^\/transaction\/new$/, TransactionNew],
  [/^\/transaction\/([^/]+)\/edit$/, TransactionEdit],
  [/^\/transaction\/([^/]+)$/, TransactionPage],
  [/^\/backup$/, Account],
  [/^\/about$/, About],
  [/^\/privacy$/, Privacy],
  [/^\/support$/, Support],
];
type Params = Record<string, string>;
type Entry = {
  key: number;
  path: string;
  params: Params;
  Page: ComponentType;
  leaving?: boolean;
};
type State = {
  tab: string;
  tabParams: Record<string, Params>;
  seen: string[];
  stack: Entry[];
};
let state: State = { tab: "index", tabParams: {}, seen: ["index"], stack: [] };
let key = 0;
const ears = new Set<() => void>();
const set = (s: Partial<State>) => {
  state = { ...state, ...s };
  ears.forEach((f) => f());
};
const useNav = () =>
  useSyncExternalStore(
    (f) => {
      ears.add(f);
      return () => ears.delete(f);
    },
    () => state,
  );

const read = (href: any) => {
  const text = typeof href === "string" ? href : href.pathname;
  const url = new URL(text.replace(/\/\((app|tabs)\)/g, "") || "/", "https://x");
  return {
    path: url.pathname,
    params: {
      ...Object.fromEntries(url.searchParams),
      ...(typeof href === "string" ? {} : href.params),
    } as Params,
  };
};
const tabOf = (path: string) =>
  path === "/" ? "index" : TABS[path.slice(1)] ? path.slice(1) : null;
const toTab = (tab: string, params: Params) =>
  set({
    tab,
    seen: state.seen.includes(tab) ? state.seen : [...state.seen, tab],
    tabParams: { ...state.tabParams, [tab]: params },
    stack: [],
  });
const push = (href: unknown) => {
  const { path, params } = read(href);
  const tab = tabOf(path);
  if (tab) return toTab(tab, params);
  const found = PAGES.find(([re]) => re.test(path));
  if (!found) return demoNote();
  const id = path.match(found[0])?.[1];
  set({
    stack: [
      ...state.stack.filter((e) => !e.leaving),
      { key: ++key, path, params: { ...params, ...(id ? { id } : {}) }, Page: found[1] },
    ],
  });
};
const back = () => {
  const top = state.stack.filter((e) => !e.leaving).at(-1);
  if (!top) return;
  set({ stack: state.stack.map((e) => (e === top ? { ...e, leaving: true } : e)) });
  setTimeout(() => set({ stack: state.stack.filter((e) => e.key !== top.key) }), 240);
};
const dismissTo = (href: unknown) => {
  const { path, params } = read(href);
  const tab = tabOf(path);
  if (tab) return toTab(tab, params);
  const at = state.stack.findLastIndex((e) => e.path === path);
  if (at >= 0) set({ stack: state.stack.slice(0, at + 1) });
  else {
    set({ stack: state.stack.slice(0, -1) });
    push(href);
  }
};
export const router = {
  push,
  back,
  dismissTo,
  navigate: push,
  replace: (h: unknown) => {
    set({ stack: state.stack.slice(0, -1) });
    push(h);
  },
  canGoBack: () => state.stack.length > 0,
};
export const useRouter = () => router;
export type Href = string;

const Route = createContext<{ path: string; params: Params; on: boolean }>({
  path: "/",
  params: {},
  on: true,
});
export const useLocalSearchParams = () => useContext(Route).params;
export const usePathname = () => useContext(Route).path;
export const useFocusEffect = (run: () => void | (() => void)) => {
  const { on } = useContext(Route);
  useEffect(() => (on ? run() : undefined), [on, run]);
};
export const Redirect = () => null;
export const Slot = () => null;
export type ErrorBoundaryProps = { error: Error; retry: () => Promise<void> };

const At = ({
  path,
  params,
  on,
  children,
}: {
  path: string;
  params: Params;
  on: boolean;
  children: ReactNode;
}) => (
  <Route.Provider value={useMemo(() => ({ path, params, on }), [path, params, on])}>
    {children}
  </Route.Provider>
);
const none: Params = {};

export const Tabs = ({
  tabBar,
}: {
  tabBar: (p: any) => ReactNode;
  children?: ReactNode;
  screenOptions?: unknown;
}) => {
  const s = useNav();
  const names = Object.keys(TABS);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {s.seen.map((name) => {
          const Page = TABS[name];
          const on = name === s.tab;
          return (
            <View
              key={name}
              style={[{ flex: 1 }, !on && { display: "none" }]}
              aria-hidden={!on}
            >
              <At
                path={name === "index" ? "/" : `/${name}`}
                params={s.tabParams[name] ?? none}
                on={on && s.stack.length === 0}
              >
                <Page />
              </At>
            </View>
          );
        })}
      </View>
      {tabBar({
        state: {
          index: names.indexOf(s.tab),
          routes: names.map((name) => ({ key: name, name })),
        },
        navigateToTab: (k: string) => toTab(k, none),
      })}
    </View>
  );
};
Tabs.Screen = (_: { name: string }) => null;

const fill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;
export const Stack = (_: { children?: ReactNode; screenOptions?: unknown }) => {
  const s = useNav();
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }} aria-hidden={s.stack.length > 0}>
        <TabsLayout />
      </View>
      {s.stack.map((e, i) => (
        <div
          key={e.key}
          className={`page${e.path === "/transaction/new" ? " fade" : ""}${e.leaving ? " out" : ""}`}
          style={{ ...fill, display: "flex", flexDirection: "column" }}
          inert={i < s.stack.length - 1}
        >
          <At path={e.path} params={e.params} on={i === s.stack.length - 1 && !e.leaving}>
            <e.Page />
          </At>
        </div>
      ))}
    </View>
  );
};
Stack.Screen = (_: { name: string; options?: unknown }) => null;

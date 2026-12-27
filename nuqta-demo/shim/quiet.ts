import { demoNote } from "./note";
export const randomUUID = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
export const initSentry = () => undefined;
export const reportError = (where: string, e: unknown) => console.warn(where, e);
export const StatusBar = () => null;
export const preventAutoHideAsync = async () => true;
export const hide = () => undefined;
export const setStringAsync = async (s: string) => {
  await navigator.clipboard?.writeText(s).catch(() => undefined);
  return true;
};
export const launchImageLibraryAsync = async () => {
  demoNote();
  return { canceled: true, assets: null };
};
export const getLocales = () => [{ regionCode: "EG", languageCode: "en" }];
export const isAvailableAsync = async () => false;
export const cacheDirectory = "";
export const isEnabled = false;
export class File {}
export class Directory {}
export const FileMode = {};
export const Paths = {};
export const isDeviceOnline = () => true;
export const NuqtaAppUpdater = null;
export const SUPPORT_EMAIL = "";
export const sendSupportMessage = async () => {
  demoNote();
  return "cancelled";
};
export default { expoConfig: { version: "1.1.0" }, nativeAppVersion: "1.1.0" };
export const UpdateSheet = () => null;
export const UpdateRunner = () => null;
export const useHomeBusy = () => false;
export const isEmbeddedLaunch = true;
export const updateId = null;
export const createdAt = null;
export const installedVersion = () => "1.1.0";
export const parseVersion = (tag: string) =>
  tag
    .match(/^v?(\d+)\.(\d+)\.(\d+)/)
    ?.slice(1)
    .map(Number) ?? null;
export const isNewer = () => false;

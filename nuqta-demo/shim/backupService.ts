import { EMPTY_BACKUP_STATE } from "./deviceState";
import { BackupError } from "@/services/backup/errors";
import { demoNote } from "./note";
const onPhone = async (): Promise<never> => {
  demoNote();
  throw new BackupError("cancelled");
};
export const getBackupState = async () => EMPTY_BACKUP_STATE;
export const linkedAccount = async () => null;
export const findStartBackup = async () => null;
export const findRestorableBackup = async () => null;
export const hasUnsavedChanges = async () => false;
export const autoBackupIfDue = async () => null;
export const retryFailedBackup = async () => null;
export const markWarningShown = async () => undefined;
export const clearsByItself = () => false;
export const nextRetryDelayMs = () => null;
export const OFFLINE_RETRY_POLL_MS = 60000;
export const linkDrive = onPhone,
  linkForRestore = onPhone,
  backupNow = onPhone,
  enableDrive = onPhone,
  unlinkDrive = onPhone;
export const restoreLatest = onPhone,
  mergeWithLatest = onPhone,
  keepThisDevice = onPhone,
  deleteAccount = onPhone;

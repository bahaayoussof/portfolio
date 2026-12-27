export const EMPTY_BACKUP_STATE = {
  linkedEmail: null,
  linkedName: null,
  linkedPhoto: null,
  signedOutName: null,
  lastSyncedFileId: null,
  lastSuccessAt: null,
  lastAttemptAt: null,
  lastStamp: null,
  lastError: null,
  failingSince: null,
  warningsShown: 0,
  conflict: null,
  lastMergeSkipped: null,
  driveFolderId: null,
  driveFolderDuplicate: false,
  linkLost: false,
};
export const isStarted = async () => true;
export const markStarted = async () => undefined;

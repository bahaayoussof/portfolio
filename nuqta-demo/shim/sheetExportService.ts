// Saving an Excel file needs the phone's folders: the row says so, and the count it shows is real.
import { listAll } from "./localStore";
import { demoNote } from "./note";
export class SheetExportError extends Error {
  folder = null;
  folderUri = null;
  constructor(
    readonly category: string,
    cause?: unknown,
  ) {
    super(category, { cause });
  }
}
export const readExportData = async () => listAll();
export const exportNotebook = async () => {
  demoNote();
  return { status: "canceled" as const };
};
export const canShare = () => false;
export const clearShareCopies = () => undefined;
export const shareNotebook = async () => demoNote();
export const openNotebook = async () => demoNote();
export const canOpenNotebook = async () => false;

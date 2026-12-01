import type { MappedImportKind } from "./unified-import";

export type ImportWorkbookSheetQueueStatus = "pending" | "processed" | "skipped" | "blocked";
export type ImportWorkbookSheetMapping = {
  applicationKind: MappedImportKind;
  columnMapping: string[];
  kindConfirmed: boolean;
};
export type ImportWorkbookQueueSheetInput = {
  worksheetName: string;
  detectedKind: string;
  headerCount: number;
};
export type ImportWorkbookQueueSheet = ImportWorkbookQueueSheetInput & {
  status: ImportWorkbookSheetQueueStatus;
  sampleRowCount: number | null;
  mapping: ImportWorkbookSheetMapping | null;
};
export type ImportWorkbookQueue = {
  fileHash: string;
  fileName: string;
  sheets: ImportWorkbookQueueSheet[];
};

const UNSUPPORTED_WORKBOOK_KINDS = new Set(["suppliers", "orders", "pricing"]);

export function createOrResumeImportWorkbookQueue(
  previous: ImportWorkbookQueue | null,
  fileHash: string,
  fileName: string,
  sheets: ImportWorkbookQueueSheetInput[],
): ImportWorkbookQueue {
  const canResume = previous?.fileHash === fileHash;
  return {
    fileHash,
    fileName,
    sheets: sheets.map((sheet) => {
      const old = canResume
        ? previous.sheets.find((candidate) => candidate.worksheetName === sheet.worksheetName)
        : undefined;
      const status: ImportWorkbookSheetQueueStatus =
        old?.status ?? (UNSUPPORTED_WORKBOOK_KINDS.has(sheet.detectedKind) ? "blocked" : "pending");
      return {
        ...sheet,
        status,
        sampleRowCount: old?.sampleRowCount ?? null,
        mapping: old?.mapping ? { ...old.mapping, columnMapping: [...old.mapping.columnMapping] } : null,
      };
    }),
  };
}

export function updateImportWorkbookQueueSheet(
  queue: ImportWorkbookQueue,
  worksheetName: string,
  patch: Partial<Pick<ImportWorkbookQueueSheet, "status" | "sampleRowCount" | "mapping">>,
): ImportWorkbookQueue {
  let found = false;
  const sheets = queue.sheets.map((sheet) => {
    if (sheet.worksheetName !== worksheetName) return sheet;
    found = true;
    return {
      ...sheet,
      ...patch,
      mapping: patch.mapping
        ? { ...patch.mapping, columnMapping: [...patch.mapping.columnMapping] }
        : patch.mapping === null ? null : sheet.mapping,
    };
  });
  return found ? { ...queue, sheets } : queue;
}

export function getNextReviewableImportWorkbookSheet(queue: ImportWorkbookQueue) {
  // Blocked means no approved apply contract; it remains reviewable so the user can inspect and skip it.
  return queue.sheets.find((sheet) => sheet.status === "pending" || sheet.status === "blocked") ?? null;
}

export function summarizeImportWorkbookQueue(queue: ImportWorkbookQueue) {
  const pendingSheets = queue.sheets.filter((sheet) => sheet.status === "pending");
  const reviewableSheets = queue.sheets.filter((sheet) => sheet.status === "pending" || sheet.status === "blocked");
  return {
    pending: pendingSheets.length,
    processed: queue.sheets.filter((sheet) => sheet.status === "processed").length,
    skipped: queue.sheets.filter((sheet) => sheet.status === "skipped").length,
    blocked: queue.sheets.filter((sheet) => sheet.status === "blocked").length,
    reviewableSheetNames: reviewableSheets.map((sheet) => sheet.worksheetName),
  };
}

 
/** File-level duplicate lookup cannot safely target a worksheet in a multi-sheet workbook. */
export function isWorkbookDuplicateAmbiguous(worksheetCount: number): boolean {
  return Number.isSafeInteger(worksheetCount) && worksheetCount > 1;
}

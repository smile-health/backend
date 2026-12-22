/**
 * Laporan siap unduh dibuat cron hanya dalam en dan id (scripts/cron/download-report).
 * Bahasa lain (ar, ru) mendapat berkas Inggris.
 */
export const preGeneratedReportLanguage = (language?: string) =>
  language === "id" ? "id" : "en"

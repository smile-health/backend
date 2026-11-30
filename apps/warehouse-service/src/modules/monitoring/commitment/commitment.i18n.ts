import { Context } from "hono"

const PREFIX = "dashboard.commitment_monitoring"

/**
 * Fallback texts for the dashboard.commitment_monitoring.* keys.
 *
 * SMILE Platform keeps these keys only in Tolgee. SMILE Health may not have
 * them yet, and a missing key would otherwise be shown to the user as the raw
 * key (e.g. "dashboard.commitment_monitoring.title_national"). Tolgee or the
 * lib lang files still win whenever they define the key.
 */
export const COMMITMENT_MONITORING_TEXTS: Record<
  string,
  { en: string; id: string }
> = {
  title_national: {
    en: "Annual Commitment vs Realization - National Level",
    id: "Komitmen vs Realisasi Tahunan - Level Nasional",
  },
  title_province: {
    en: "Annual Commitment vs Realization - Province Level",
    id: "Komitmen vs Realisasi Tahunan - Level Provinsi",
  },
  title_annual_needs: {
    en: "Annual Needs and Remaining Stock",
    id: "Kebutuhan Tahunan dan Sisa Stok",
  },
  title_realization_target: {
    en: "Realization and Target",
    id: "Realisasi dan Target",
  },
  buffer_not_sent: { en: "Buffer Not Sent", id: "Buffer Belum Terkirim" },
  buffer_sent: { en: "Buffer Sent", id: "Buffer Terkirim" },
  allocation_sent: { en: "Allocation Sent", id: "Alokasi Terkirim" },
  allocation_not_sent: {
    en: "Allocation Not Sent",
    id: "Alokasi Belum Terkirim",
  },
  consumption: { en: "Consumption", id: "Konsumsi" },
  stocks: { en: "Stock", id: "Stok" },
  remaining_annual_needs: {
    en: "Remaining Annual Needs",
    id: "Sisa Kebutuhan Tahunan",
  },
  commitment_sent: { en: "Commitment Sent", id: "Komitmen Terkirim" },
  commitment_not_sent: {
    en: "Commitment Not Sent",
    id: "Komitmen Belum Terkirim",
  },
  "sheet.commitment_monitoring": {
    en: "Commitment Monitoring",
    id: "Monitoring Komitmen",
  },
  "sheet.province_data": { en: "Province Data", id: "Data Provinsi" },
  "excel.material_name": { en: "Material Name", id: "Nama Material" },
  "excel.contract_number": { en: "Contract Number", id: "Nomor Kontrak" },
  "excel.contract_year": { en: "Contract Year", id: "Tahun Kontrak" },
  "excel.realization_year": {
    en: "Realization Year",
    id: "Tahun Realisasi",
  },
  "excel.stock_on_contract": {
    en: "Stock on Contract",
    id: "Stok Sesuai Kontrak",
  },
  "excel.allocation_sent_dose": {
    en: "Allocation Sent (Dose)",
    id: "Alokasi Terkirim (Dosis)",
  },
  "excel.allocation_sent_vial": {
    en: "Allocation Sent (Vial)",
    id: "Alokasi Terkirim (Vial)",
  },
  "excel.buffer_sent_dose": {
    en: "Buffer Sent (Dose)",
    id: "Buffer Terkirim (Dosis)",
  },
  "excel.buffer_sent_vial": {
    en: "Buffer Sent (Vial)",
    id: "Buffer Terkirim (Vial)",
  },
  "excel.allocation_not_sent_dose": {
    en: "Allocation Not Sent (Dose)",
    id: "Alokasi Belum Terkirim (Dosis)",
  },
  "excel.allocation_not_sent_vial": {
    en: "Allocation Not Sent (Vial)",
    id: "Alokasi Belum Terkirim (Vial)",
  },
  "excel.buffer_not_sent_dose": {
    en: "Buffer Not Sent (Dose)",
    id: "Buffer Belum Terkirim (Dosis)",
  },
  "excel.buffer_not_sent_vial": {
    en: "Buffer Not Sent (Vial)",
    id: "Buffer Belum Terkirim (Vial)",
  },
  "excel.province": { en: "Province", id: "Provinsi" },
  "excel.material": { en: "Material", id: "Material" },
  "excel.total_annual_need": {
    en: "Total Annual Needs",
    id: "Total Kebutuhan Tahunan",
  },
  "excel.total_commitment": { en: "Total Commitment", id: "Total Komitmen" },
  "excel.buffer_receipt": {
    en: "Central Buffer Receipt",
    id: "Penerimaan Buffer Pusat",
  },
  "excel.allocation_sent": { en: "Allocation Sent", id: "Alokasi Terkirim" },
  "excel.allocation_not_sent": {
    en: "Allocation Not Sent",
    id: "Alokasi Belum Terkirim",
  },
}

/**
 * Translate a dashboard.commitment_monitoring.<key> text, falling back to the
 * built-in text in the request language when no translation exists.
 */
export function translateCommitment(c: Context, key: string): string {
  const fullKey = `${PREFIX}.${key}`
  const fallback = COMMITMENT_MONITORING_TEXTS[key]
  const language = c.var?.language === "id" ? "id" : "en"
  const defaultValue = fallback ? fallback[language] : fullKey

  const translated = c.var?.t ? c.var.t(fullKey, { defaultValue }) : undefined

  if (typeof translated !== "string" || translated === fullKey) {
    return defaultValue
  }

  return translated
}

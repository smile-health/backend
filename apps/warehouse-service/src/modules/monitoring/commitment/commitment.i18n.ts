import {
  LocalizedText,
  translateWithFallback,
} from "@/common/i18n/server-texts.js"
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
export const COMMITMENT_MONITORING_TEXTS: Record<string, LocalizedText> = {
  title_national: {
    en: "Annual Commitment vs Realization - National Level",
    id: "Komitmen vs Realisasi Tahunan - Level Nasional",
    ar: "الالتزام السنوي مقابل التنفيذ - المستوى الوطني",
    ru: "Годовое обязательство и исполнение - национальный уровень",
    zh: "年度承诺与执行情况 - 国家级",
  },
  title_province: {
    en: "Annual Commitment vs Realization - Province Level",
    id: "Komitmen vs Realisasi Tahunan - Level Provinsi",
    ar: "الالتزام السنوي مقابل التنفيذ - مستوى المحافظة",
    ru: "Годовое обязательство и исполнение - уровень провинции",
    zh: "年度承诺与执行情况 - 省级",
  },
  title_annual_needs: {
    en: "Annual Needs and Remaining Stock",
    id: "Kebutuhan Tahunan dan Sisa Stok",
    ar: "الاحتياجات السنوية والمخزون المتبقي",
    ru: "Годовая потребность и остаток запаса",
    zh: "年度需求与剩余库存",
  },
  title_realization_target: {
    en: "Realization and Target",
    id: "Realisasi dan Target",
    ar: "التنفيذ والهدف",
    ru: "Исполнение и целевой показатель",
    zh: "执行情况与目标",
  },
  buffer_not_sent: {
    en: "Buffer Not Sent",
    id: "Buffer Belum Terkirim",
    ar: "مخزون احتياطي غير مُرسل",
    ru: "Резерв не отправлен",
    zh: "未发送缓冲量",
  },
  buffer_sent: {
    en: "Buffer Sent",
    id: "Buffer Terkirim",
    ar: "مخزون احتياطي مُرسل",
    ru: "Резерв отправлен",
    zh: "已发送缓冲量",
  },
  allocation_sent: {
    en: "Allocation Sent",
    id: "Alokasi Terkirim",
    ar: "مخصصات مُرسلة",
    ru: "Распределение отправлено",
    zh: "已发送分配量",
  },
  allocation_not_sent: {
    en: "Allocation Not Sent",
    id: "Alokasi Belum Terkirim",
    ar: "مخصصات غير مُرسلة",
    ru: "Распределение не отправлено",
    zh: "未发送分配量",
  },
  consumption: {
    en: "Consumption",
    id: "Konsumsi",
    ar: "الاستهلاك",
    ru: "Расход",
    zh: "消耗",
  },
  stocks: {
    en: "Stock",
    id: "Stok",
    ar: "المخزون",
    ru: "Запас",
    zh: "库存",
  },
  remaining_annual_needs: {
    en: "Remaining Annual Needs",
    id: "Sisa Kebutuhan Tahunan",
    ar: "الاحتياجات السنوية المتبقية",
    ru: "Оставшаяся годовая потребность",
    zh: "剩余年度需求",
  },
  commitment_sent: {
    en: "Commitment Sent",
    id: "Komitmen Terkirim",
    ar: "التزامات مُرسلة",
    ru: "Обязательство отправлено",
    zh: "已发送承诺量",
  },
  commitment_not_sent: {
    en: "Commitment Not Sent",
    id: "Komitmen Belum Terkirim",
    ar: "التزامات غير مُرسلة",
    ru: "Обязательство не отправлено",
    zh: "未发送承诺量",
  },
  "sheet.commitment_monitoring": {
    en: "Commitment Monitoring",
    id: "Monitoring Komitmen",
    ar: "متابعة الالتزامات",
    ru: "Мониторинг обязательств",
    zh: "承诺监测",
  },
  "sheet.province_data": {
    en: "Province Data",
    id: "Data Provinsi",
    ar: "بيانات المحافظات",
    ru: "Данные по провинциям",
    zh: "省级数据",
  },
  "excel.material_name": {
    en: "Material Name",
    id: "Nama Material",
    ar: "اسم المادة",
    ru: "Название материала",
    zh: "物资名称",
  },
  "excel.contract_number": {
    en: "Contract Number",
    id: "Nomor Kontrak",
    ar: "رقم العقد",
    ru: "Номер контракта",
    zh: "合同编号",
  },
  "excel.contract_year": {
    en: "Contract Year",
    id: "Tahun Kontrak",
    ar: "سنة العقد",
    ru: "Год контракта",
    zh: "合同年份",
  },
  "excel.realization_year": {
    en: "Realization Year",
    id: "Tahun Realisasi",
    ar: "سنة التنفيذ",
    ru: "Год исполнения",
    zh: "执行年份",
  },
  "excel.stock_on_contract": {
    en: "Stock on Contract",
    id: "Stok Sesuai Kontrak",
    ar: "المخزون حسب العقد",
    ru: "Запас по контракту",
    zh: "合同约定库存",
  },
  "excel.allocation_sent_dose": {
    en: "Allocation Sent (Dose)",
    id: "Alokasi Terkirim (Dosis)",
    ar: "مخصصات مُرسلة (جرعة)",
    ru: "Распределение отправлено (дозы)",
    zh: "已发送分配量（剂）",
  },
  "excel.allocation_sent_vial": {
    en: "Allocation Sent (Vial)",
    id: "Alokasi Terkirim (Vial)",
    ar: "مخصصات مُرسلة (قارورة)",
    ru: "Распределение отправлено (флаконы)",
    zh: "已发送分配量（瓶）",
  },
  "excel.buffer_sent_dose": {
    en: "Buffer Sent (Dose)",
    id: "Buffer Terkirim (Dosis)",
    ar: "مخزون احتياطي مُرسل (جرعة)",
    ru: "Резерв отправлен (дозы)",
    zh: "已发送缓冲量（剂）",
  },
  "excel.buffer_sent_vial": {
    en: "Buffer Sent (Vial)",
    id: "Buffer Terkirim (Vial)",
    ar: "مخزون احتياطي مُرسل (قارورة)",
    ru: "Резерв отправлен (флаконы)",
    zh: "已发送缓冲量（瓶）",
  },
  "excel.allocation_not_sent_dose": {
    en: "Allocation Not Sent (Dose)",
    id: "Alokasi Belum Terkirim (Dosis)",
    ar: "مخصصات غير مُرسلة (جرعة)",
    ru: "Распределение не отправлено (дозы)",
    zh: "未发送分配量（剂）",
  },
  "excel.allocation_not_sent_vial": {
    en: "Allocation Not Sent (Vial)",
    id: "Alokasi Belum Terkirim (Vial)",
    ar: "مخصصات غير مُرسلة (قارورة)",
    ru: "Распределение не отправлено (флаконы)",
    zh: "未发送分配量（瓶）",
  },
  "excel.buffer_not_sent_dose": {
    en: "Buffer Not Sent (Dose)",
    id: "Buffer Belum Terkirim (Dosis)",
    ar: "مخزون احتياطي غير مُرسل (جرعة)",
    ru: "Резерв не отправлен (дозы)",
    zh: "未发送缓冲量（剂）",
  },
  "excel.buffer_not_sent_vial": {
    en: "Buffer Not Sent (Vial)",
    id: "Buffer Belum Terkirim (Vial)",
    ar: "مخزون احتياطي غير مُرسل (قارورة)",
    ru: "Резерв не отправлен (флаконы)",
    zh: "未发送缓冲量（瓶）",
  },
  "excel.province": {
    en: "Province",
    id: "Provinsi",
    ar: "المحافظة",
    ru: "Провинция",
    zh: "省",
  },
  "excel.material": {
    en: "Material",
    id: "Material",
    ar: "المادة",
    ru: "Материал",
    zh: "物资",
  },
  "excel.total_annual_need": {
    en: "Total Annual Needs",
    id: "Total Kebutuhan Tahunan",
    ar: "إجمالي الاحتياجات السنوية",
    ru: "Общая годовая потребность",
    zh: "年度需求总量",
  },
  "excel.total_commitment": {
    en: "Total Commitment",
    id: "Total Komitmen",
    ar: "إجمالي الالتزامات",
    ru: "Общее обязательство",
    zh: "承诺总量",
  },
  "excel.buffer_receipt": {
    en: "Central Buffer Receipt",
    id: "Penerimaan Buffer Pusat",
    ar: "استلام المخزون الاحتياطي المركزي",
    ru: "Получение центрального резерва",
    zh: "中央缓冲库存接收",
  },
  "excel.allocation_sent": {
    en: "Allocation Sent",
    id: "Alokasi Terkirim",
    ar: "مخصصات مُرسلة",
    ru: "Распределение отправлено",
    zh: "已发送分配量",
  },
  "excel.allocation_not_sent": {
    en: "Allocation Not Sent",
    id: "Alokasi Belum Terkirim",
    ar: "مخصصات غير مُرسلة",
    ru: "Распределение не отправлено",
    zh: "未发送分配量",
  },
}

/**
 * Translate a dashboard.commitment_monitoring.<key> text, falling back to the
 * built-in text in the request language when no translation exists.
 */
export function translateCommitment(c: Context, key: string): string {
  return translateWithFallback(
    c,
    `${PREFIX}.${key}`,
    COMMITMENT_MONITORING_TEXTS[key]
  )
}

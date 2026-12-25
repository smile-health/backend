import {
  resolveLanguage,
  SupportedLanguage,
} from "@smile-health/lib/language.js"
import { Context } from "hono"

export type LocalizedText = Record<SupportedLanguage, string>

/**
 * Teks yang dulu tertulis langsung di kode. Terjemahan dari Tolgee tetap menang;
 * teks di sini dipakai kalau kuncinya belum ada di Tolgee.
 */
export const SERVER_TEXTS = {
  "common.total": {
    en: "Total",
    id: "Total",
    ar: "الإجمالي",
    ru: "Всего",
    zh: "合计",
    ja: "合計",
  },
  "common.value": {
    en: "Value",
    id: "Nilai",
    ar: "القيمة",
    ru: "Значение",
    zh: "数值",
    ja: "値",
  },
  "common.week_year": {
    en: "Week {week} {year}",
    id: "Minggu {week} {year}",
    ar: "الأسبوع {week} {year}",
    ru: "Неделя {week} {year}",
    zh: "{year}年第{week}周",
    ja: "{year}年第{week}週",
  },
  "common.province": {
    en: "Province",
    id: "Provinsi",
    ar: "المحافظة",
    ru: "Провинция",
    zh: "省",
    ja: "州",
  },
  "common.regency": {
    en: "City/District",
    id: "Kabupaten/Kota",
    ar: "المدينة/المقاطعة",
    ru: "Город/округ",
    zh: "市/县",
    ja: "県・市",
  },
  "common.entity_id": {
    en: "ID",
    id: "ID",
    ar: "المعرّف",
    ru: "ID",
    zh: "ID",
    ja: "ID",
  },
  "common.entity": {
    en: "Asset Name",
    id: "Nama Asset",
    ar: "اسم الأصل",
    ru: "Название оборудования",
    zh: "资产名称",
    ja: "資産名",
  },
  "common.entity_tag": {
    en: "Tag",
    id: "Tag",
    ar: "الوسم",
    ru: "Тег",
    zh: "标签",
    ja: "タグ",
  },
  "dashboard.temp_status.sheet": {
    en: "Temperature Status",
    id: "Status Suhu",
    ar: "حالة درجة الحرارة",
    ru: "Статус температуры",
    zh: "温度状态",
    ja: "温度ステータス",
  },
  "dashboard.temp_status.header.less_than_temp": {
    en: "Below temperature range",
    id: "Kurang dari suhu",
    ar: "أقل من نطاق درجة الحرارة",
    ru: "Ниже диапазона температуры",
    zh: "低于温度范围",
    ja: "温度範囲未満",
  },
  "dashboard.temp_status.header.between_temp_low": {
    en: "Between temperatures",
    id: "Antara suhu",
    ar: "بين درجتي الحرارة",
    ru: "Между температурами",
    zh: "温度区间之间",
    ja: "温度範囲の間",
  },
  "dashboard.temp_status.header.normal_temp": {
    en: "Normal temperature",
    id: "Normal suhu",
    ar: "درجة حرارة طبيعية",
    ru: "Нормальная температура",
    zh: "温度正常",
    ja: "正常温度",
  },
  "dashboard.temp_status.header.more_than_temp": {
    en: "Above temperature range",
    id: "Lebih dari suhu",
    ar: "أعلى من نطاق درجة الحرارة",
    ru: "Выше диапазона температуры",
    zh: "高于温度范围",
    ja: "温度範囲超過",
  },
  "dashboard.temp_status.header.offline": {
    en: "Offline",
    id: "Offline",
    ar: "غير متصل",
    ru: "Не в сети",
    zh: "离线",
    ja: "オフライン",
  },
  "dashboard.temp_status.header.duration_less_than_temp": {
    en: "Duration below temperature range",
    id: "Durasi kurang dari suhu",
    ar: "المدة أقل من نطاق درجة الحرارة",
    ru: "Длительность ниже диапазона",
    zh: "低于温度范围时长",
    ja: "温度範囲未満の時間",
  },
  "dashboard.temp_status.header.duration_between_temp_low": {
    en: "Duration between temperatures",
    id: "Durasi antara suhu",
    ar: "المدة بين درجتي الحرارة",
    ru: "Длительность между температурами",
    zh: "温度区间之间时长",
    ja: "温度範囲の間の時間",
  },
  "dashboard.temp_status.header.duration_normal_temp": {
    en: "Duration at normal temperature",
    id: "Durasi normal suhu",
    ar: "المدة في درجة الحرارة الطبيعية",
    ru: "Длительность нормальной температуры",
    zh: "温度正常时长",
    ja: "正常温度の時間",
  },
  "dashboard.temp_status.header.duration_more_than_temp": {
    en: "Duration above temperature range",
    id: "Durasi lebih dari suhu",
    ar: "المدة أعلى من نطاق درجة الحرارة",
    ru: "Длительность выше диапазона",
    zh: "高于温度范围时长",
    ja: "温度範囲超過の時間",
  },
  "dashboard.temp_status.header.duration_offline": {
    en: "Offline duration",
    id: "Durasi offline",
    ar: "مدة عدم الاتصال",
    ru: "Длительность вне сети",
    zh: "离线时长",
    ja: "オフライン時間",
  },
  "smile_vs_asik.export.smile_consumption": {
    en: "SMILE Consumption",
    id: "Konsumsi SMILE",
    ar: "استهلاك SMILE",
    ru: "Расход SMILE",
    zh: "SMILE消耗",
    ja: "SMILE消費",
  },
  "smile_vs_asik.export.asik_coverage": {
    en: "ASIK Coverage",
    id: "Cakupan ASIK",
    ar: "تغطية ASIK",
    ru: "Охват ASIK",
    zh: "ASIK接种数",
    ja: "ASIK接種数",
  },
  "smile_vs_asik.export.percentage": {
    en: "Percentage",
    id: "Persentase",
    ar: "النسبة المئوية",
    ru: "Процент",
    zh: "百分比",
    ja: "割合",
  },
  "smile_vs_asik.export.dose_per_vial": {
    en: "Doses per Vial",
    id: "Jumlah Dosis per Vial",
    ar: "عدد الجرعات لكل قارورة",
    ru: "Доз во флаконе",
    zh: "每瓶剂数",
    ja: "バイアル当たり回分数",
  },
  "smile_vs_asik.export.usage_index": {
    en: "Usage Index",
    id: "Indeks Pemakaian",
    ar: "مؤشر الاستخدام",
    ru: "Индекс использования",
    zh: "使用指数",
    ja: "使用指数",
  },
  "smile_vs_asik.export.target": {
    en: "Target",
    id: "Sasaran",
    ar: "الفئة المستهدفة",
    ru: "Целевая группа",
    zh: "目标人群",
    ja: "対象者",
  },
  "smile_vs_asik.export.coverage": {
    en: "Coverage",
    id: "Cakupan",
    ar: "التغطية",
    ru: "Охват",
    zh: "接种率",
    ja: "接種率",
  },
  "smile_vs_asik.export.smile_period_from": {
    en: "SMILE Period (From)",
    id: "Periode SMILE (Dari)",
    ar: "فترة SMILE (من)",
    ru: "Период SMILE (с)",
    zh: "SMILE期间（从）",
    ja: "SMILE期間（開始）",
  },
  "smile_vs_asik.export.smile_period_to": {
    en: "SMILE Period (To)",
    id: "Periode SMILE (Sampai)",
    ar: "فترة SMILE (إلى)",
    ru: "Период SMILE (по)",
    zh: "SMILE期间（至）",
    ja: "SMILE期間（終了）",
  },
  "smile_vs_asik.export.asik_period": {
    en: "ASIK Period",
    id: "Periode ASIK",
    ar: "فترة ASIK",
    ru: "Период ASIK",
    zh: "ASIK期间",
    ja: "ASIK期間",
  },
  "smile_vs_asik.export.region": {
    en: "Region",
    id: "Region",
    ar: "المنطقة",
    ru: "Регион",
    zh: "地区",
    ja: "地域",
  },
  "smile_vs_asik.export.vendor": {
    en: "Vendor",
    id: "Vendor",
    ar: "المورّد",
    ru: "Поставщик",
    zh: "供货方",
    ja: "供給元",
  },
  "smile_vs_asik.export.customer": {
    en: "Customer",
    id: "Customer",
    ar: "العميل",
    ru: "Получатель",
    zh: "收货方",
    ja: "納入先",
  },
  "smile_vs_asik.export.target_year": {
    en: "Target Year",
    id: "Tahun Target",
    ar: "سنة الهدف",
    ru: "Целевой год",
    zh: "目标年份",
    ja: "目標年",
  },
  "smile_vs_asik.export.exported_at": {
    en: "Exported At",
    id: "Waktu Export",
    ar: "وقت التصدير",
    ru: "Время экспорта",
    zh: "导出时间",
    ja: "エクスポート日時",
  },
} satisfies Record<string, LocalizedText>

export type ServerTextKey = keyof typeof SERVER_TEXTS

/** Terjemahan `key`, atau teks bawaan sesuai bahasa permintaan kalau kuncinya tidak ada. */
export function translateWithFallback(
  c: Context,
  key: string,
  text?: LocalizedText,
  params: Record<string, string | number> = {}
): string {
  const defaultValue = Object.entries(params).reduce(
    (value, [name, param]) => value.replaceAll(`{${name}}`, String(param)),
    text?.[resolveLanguage(c.var?.language)] ?? key
  )
  const translated = c.var?.t?.(key, { ...params, defaultValue })

  return typeof translated !== "string" || translated === key
    ? defaultValue
    : translated
}

export const serverText = (
  c: Context,
  key: ServerTextKey,
  params?: Record<string, string | number>
): string => translateWithFallback(c, key, SERVER_TEXTS[key], params)

import { AsyncLocalStorage } from "async_hooks"
import moment from "moment"
import "moment/locale/ar.js"
import "moment/locale/id.js"
import "moment/locale/ru.js"
import "moment/locale/zh-cn.js"
import "moment/locale/ja.js"
import "moment/locale/fr.js"
import "moment/locale/sw.js"
import "moment/locale/es.js"
import "moment/locale/hi.js"

// Locale "ar" bawaan moment mengubah digit hasil format() menjadi angka Arab-India (٢٠٢٦-٠١-٠١).
// Angka di laporan dan label selalu Latin; hanya nama bulan/hari yang mengikuti bahasa.
moment.updateLocale("ar", {
  preparse: (s: string) => s,
  postformat: (s: string) => s,
})

// Locale "hi" bawaan moment juga mengubah digit (०-९). Nama bulan ditulis dengan anusvara supaya
// sama dengan Intl (सितंबर, bukan सितम्बर).
moment.updateLocale("hi", {
  preparse: (s: string) => s,
  postformat: (s: string) => s,
  months:
    "जनवरी_फ़रवरी_मार्च_अप्रैल_मई_जून_जुलाई_अगस्त_सितंबर_अक्टूबर_नवंबर_दिसंबर".split(
      "_"
    ),
})

// Kode bahasa aplikasi "zh", sedangkan moment menamainya "zh-cn".
moment.defineLocale("zh", { parentLocale: "zh-cn" })

// Locale global moment selalu "en" dan tidak pernah diganti per permintaan: locale global berlaku
// untuk seluruh proses, jadi menggantinya membocorkan bahasa ke permintaan lain yang sedang berjalan.
// Hari pertama minggu juga ikut locale (ar: Sabtu, ru: Senin), padahal ClickHouse toWeek() dan
// toStartOfWeek() memakai Minggu seperti "en".
moment.locale("en")

const displayLocale = new AsyncLocalStorage<string>()

/** Jalankan `fn` dengan bahasa tampilan tertentu (satu permintaan HTTP atau satu pesan worker). */
export const runWithDisplayLocale = <T>(language: string, fn: () => T): T =>
  displayLocale.run(language, fn)

// Pola tanggal di kode berurutan hari-bulan-tahun; bahasa Cina dan Jepang menulis tahun dulu.
const YEAR_FIRST_LANGUAGES = ["zh", "ja"]

const toYearFirstFormat = (format: string) =>
  format
    .replace(/\bDD? MMMM? YYYY\b/g, "YYYY年M月D日")
    .replace(/\bMMMM? YYYY\b/g, "YYYY年M月")
    .replace(/\bDD? MMMM?\b/g, "M月D日")

/** Salinan moment dengan nama bulan/hari sesuai bahasa. Hanya untuk teks tampilan, bukan query. */
export const localizeMoment = (date: moment.Moment): moment.Moment => {
  const language = displayLocale.getStore() ?? "en"
  const localized = date.clone().locale(language)
  if (YEAR_FIRST_LANGUAGES.includes(language)) {
    const format = localized.format.bind(localized)
    localized.format = (template?: string) =>
      format(template && toYearFirstFormat(template))
  }
  return localized
}

/** moment() untuk teks tampilan. Untuk parameter query tetap pakai moment(). */
export const displayMoment = (
  ...args: Parameters<typeof moment>
): moment.Moment => localizeMoment(moment(...args))

export default moment

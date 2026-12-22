import { AsyncLocalStorage } from "async_hooks"
import moment from "moment"
import "moment/locale/ar.js"
import "moment/locale/id.js"
import "moment/locale/ru.js"

// Locale "ar" bawaan moment mengubah digit hasil format() menjadi angka Arab-India (٢٠٢٦-٠١-٠١).
// Angka di laporan dan label selalu Latin; hanya nama bulan/hari yang mengikuti bahasa.
moment.updateLocale("ar", {
  preparse: (s: string) => s,
  postformat: (s: string) => s,
})

// Locale global moment selalu "en" dan tidak pernah diganti per permintaan: locale global berlaku
// untuk seluruh proses, jadi menggantinya membocorkan bahasa ke permintaan lain yang sedang berjalan.
// Hari pertama minggu juga ikut locale (ar: Sabtu, ru: Senin), padahal ClickHouse toWeek() dan
// toStartOfWeek() memakai Minggu seperti "en".
moment.locale("en")

const displayLocale = new AsyncLocalStorage<string>()

/** Jalankan `fn` dengan bahasa tampilan tertentu (satu permintaan HTTP atau satu pesan worker). */
export const runWithDisplayLocale = <T>(language: string, fn: () => T): T =>
  displayLocale.run(language, fn)

/** Salinan moment dengan nama bulan/hari sesuai bahasa. Hanya untuk teks tampilan, bukan query. */
export const localizeMoment = (date: moment.Moment): moment.Moment =>
  date.clone().locale(displayLocale.getStore() ?? "en")

/** moment() untuk teks tampilan. Untuk parameter query tetap pakai moment(). */
export const displayMoment = (
  ...args: Parameters<typeof moment>
): moment.Moment => localizeMoment(moment(...args))

export default moment

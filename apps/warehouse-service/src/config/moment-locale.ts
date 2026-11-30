import moment from "moment"
import "moment/locale/ar.js"

// Locale "ar" bawaan moment mengubah digit hasil format() menjadi angka Arab-India (٢٠٢٦-٠١-٠١).
// Tanggal hasil format() dipakai langsung sebagai parameter query ClickHouse, yang hanya menerima
// digit Latin, sehingga semua dashboard gagal 500 saat Accept-Language: ar. Nama bulan/hari tetap Arab.
moment.updateLocale("ar", {
  preparse: (s: string) => s,
  postformat: (s: string) => s,
})
// updateLocale ikut mengganti locale global; kembalikan ke default.
moment.locale("en")

/** Locale moment untuk header Accept-Language (mis. "ar-SA,ar;q=0.9" -> "ar"). */
export function resolveMomentLocale(header?: string | null): string {
  const tag = (header || "en").split(",")[0].trim().toLowerCase()
  return tag.startsWith("ar") ? "ar" : tag || "en"
}

export default moment

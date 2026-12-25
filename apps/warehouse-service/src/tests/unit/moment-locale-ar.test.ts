import { describe, expect, it } from "vitest"
import moment from "moment"
import { displayMoment, runWithDisplayLocale } from "@/config/moment-locale.js"

describe("moment locale", () => {
  it.each([
    ["en", "01 May 2026"],
    ["id", "01 Mei 2026"],
    ["ar", "01 مايو 2026"],
    ["ru", "01 мая 2026"],
    ["zh", "2026年5月1日"],
    ["ja", "2026年5月1日"],
    ["fr", "01 mai 2026"],
    ["sw", "01 Mei 2026"],
    ["es", "01 mayo 2026"],
    ["hi", "01 मई 2026"],
  ])("%s: nama bulan ikut bahasa, digit tetap Latin", (language, label) => {
    runWithDisplayLocale(language, () => {
      expect(displayMoment("2026-05-01").format("DD MMMM YYYY")).toBe(label)
      expect(displayMoment("2026-05-01").format("YYYY-MM-DD HH:mm:ss")).toBe(
        "2026-05-01 00:00:00"
      )
    })
  })

  it("moment() untuk query tidak terpengaruh bahasa permintaan", () => {
    for (const language of ["en", "id", "ar", "ru", "zh", "ja", "fr", "sw", "es", "hi"]) {
      runWithDisplayLocale(language, () => {
        expect(moment.locale()).toBe("en")
        expect(moment("2026-01-01").format("YYYY-MM-DD HH:mm:ss")).toBe(
          "2026-01-01 00:00:00"
        )
        expect(moment("2026-01-04").week()).toBe(2)
      })
    }
  })

  it("bahasa tidak bocor antar permintaan yang berjalan bersamaan", async () => {
    const request = (language: string, wait: number) =>
      runWithDisplayLocale(language, async () => {
        await new Promise((resolve) => setTimeout(resolve, wait))
        return displayMoment("2026-05-01").format("MMMM")
      })

    expect(
      await Promise.all([
        request("ru", 20),
        request("ar", 10),
        request("id", 5),
        request("en", 0),
      ])
    ).toEqual(["май", "مايو", "Mei", "May"])
    expect(displayMoment("2026-05-01").format("MMMM")).toBe("May")
  })
})

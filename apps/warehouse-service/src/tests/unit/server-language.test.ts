import { describe, expect, it, vi } from "vitest"

vi.mock("@/common/infrastructure/database/index.js", () => ({
  execQuery: vi.fn(),
}))

vi.mock("@/config/env.js", () => ({ env: {}, default: {} }))

import i18n from "@smile-health/lib/i18n.js"
import { RequestMiddleware } from "@smile-health/lib/middlewares/request.middleware.js"
import { Hono } from "hono"
import {
  DummyDriver,
  Kysely,
  MysqlAdapter,
  MysqlIntrospector,
  MysqlQueryCompiler,
} from "kysely"
import XlsxPopulate from "xlsx-populate"
import { serverText, SERVER_TEXTS } from "@/common/i18n/server-texts.js"
import { ExcelMiddleware } from "@/common/middlewares/excel.middleware.js"
import { generatePeriods } from "@/common/utils/period.js"
import { runWithDisplayLocale } from "@/config/moment-locale.js"
import { AssetMonitoringDeviceExcel } from "@/modules/asset-monitoring-device/asset-monitoring-device.excel.js"
import { DownloadReportQuery } from "@/modules/download-report/download-report.query.js"
import { DownloadReportRepository } from "@/modules/download-report/download-report.repository.js"
import { COMMITMENT_MONITORING_TEXTS } from "@/modules/monitoring/commitment/commitment.i18n.js"
import { generatePeriodCategories } from "@/modules/stock-inventory/stock-inventory.utils.js"

const LANGUAGES = ["en", "id", "ar", "ru", "zh", "ja", "fr", "sw", "es", "hi"] as const

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ctx = (language: string, vars: object = {}): any => ({
  var: { language, t: i18n.getFixedT(language), ...vars },
  req: { header: () => undefined },
})

describe("periode", () => {
  const params = { from: "2026-04-25", to: "2026-06-10" }

  it.each(["day", "week", "month"] as const)(
    "%s: id periode sama di semua bahasa",
    (period) => {
      const ids = LANGUAGES.map((language) =>
        runWithDisplayLocale(language, () => ({
          periods: generatePeriods(
            { ...params, period } as never,
            ctx(language)
          ).map(({ id, week_number }) => [id, week_number]),
          categories: generatePeriodCategories(params.from, params.to, period),
        }))
      ).map(({ periods, categories }) => ({
        periods,
        durations: categories.durations,
        categories: categories.categories.map(({ id, week_number }) => [
          id,
          week_number,
        ]),
      }))

      for (const other of ids) expect(other).toEqual(ids[0])
      expect(JSON.stringify(ids[0])).toMatch(/^[\x20-\x7e]+$/)
    }
  )

  it.each([
    ["en", "May 2026", "Week 17 2026"],
    ["id", "Mei 2026", "Minggu 17 2026"],
    ["ar", "مايو 2026", "الأسبوع 17 2026"],
    ["ru", "май 2026", "Неделя 17 2026"],
    ["zh", "2026年5月", "2026年第17周"],
    ["ja", "2026年5月", "2026年第17週"],
    ["fr", "mai 2026", "Semaine 17 2026"],
    ["sw", "Mei 2026", "Wiki ya 17, 2026"],
    ["es", "mayo 2026", "Semana 17 2026"],
    ["hi", "मई 2026", "सप्ताह 17, 2026"],
  ])("%s: label sesuai bahasa", (language, month, week) => {
    runWithDisplayLocale(language, () => {
      const label = (period: string, index: number) =>
        generatePeriods({ ...params, period } as never, ctx(language))[index]
          ?.label
      expect(label("month", 1)).toBe(month)
      expect(label("week", 0)).toBe(week)
    })
  })
})

describe("teks server", () => {
  it("setiap teks punya semua bahasa", () => {
    for (const text of [
      ...Object.values(SERVER_TEXTS),
      ...Object.values(COMMITMENT_MONITORING_TEXTS),
    ])
      for (const language of LANGUAGES) expect(text[language]).toBeTruthy()
  })

  it("Tolgee menang atas teks bawaan", () => {
    const c = ctx("ru", { t: () => "Dari Tolgee" })
    expect(serverText(c, "common.value")).toBe("Dari Tolgee")
  })

  it.each([
    ["en", "Province", "Offline duration"],
    ["id", "Provinsi", "Durasi offline"],
    ["ar", "المحافظة", "مدة عدم الاتصال"],
    ["ru", "Провинция", "Длительность вне сети"],
    ["zh", "省", "离线时长"],
    ["ja", "州", "オフライン時間"],
    ["fr", "Province", "Durée hors ligne"],
    ["sw", "Mkoa", "Muda wa nje ya mtandao"],
    ["es", "Provincia", "Duración sin conexión"],
    ["hi", "प्रांत", "ऑफ़लाइन अवधि"],
  ])("%s: judul kolom Excel status suhu", async (language, first, last) => {
    const buffer = await new AssetMonitoringDeviceExcel().generateSummaryReport(
      ctx(language),
      [],
      {} as never
    )
    const sheet = (await XlsxPopulate.fromDataAsync(buffer)).sheet(0)
    expect(sheet.cell("A1").value()).toBe(first)
    expect(sheet.cell("O1").value()).toBe(last)
  })
})

describe("unduhan", () => {
  it.each([
    ["en", "en"],
    ["id", "id"],
    ["ar", "en"],
    ["ru", "en"],
    ["zh", "en"],
    ["ja", "en"],
    ["fr", "en"],
    ["sw", "en"],
    ["es", "en"],
    ["hi", "en"],
  ])("%s: laporan siap unduh dicari dengan lang %s", async (language, lang) => {
    const queries: { sql: string; parameters: readonly unknown[] }[] = []
    const trx = new Kysely({
      dialect: {
        createAdapter: () => new MysqlAdapter(),
        createDriver: () => new DummyDriver(),
        createIntrospector: (db) => new MysqlIntrospector(db),
        createQueryCompiler: () => new MysqlQueryCompiler(),
      },
      log: ({ query }) => queries.push(query),
    })
    const repo = new DownloadReportRepository(new DownloadReportQuery())
    const c = ctx(language, { trx, programId: 1 })
    await repo.getExportLogs(c)
    await repo.getLastIdReportLogs(c, 41)

    expect(queries).toHaveLength(3)
    for (const { sql, parameters } of queries) {
      expect(sql).toContain("`lang` = ?")
      expect(parameters).toContain(lang)
      if (lang !== language) expect(parameters).not.toContain(language)
    }
  })

  const app = new Hono()
  app.use("*", new RequestMiddleware().handle)
  app.get("/export", new ExcelMiddleware().handleExport("xlsx"), async (c) => {
    c.set("file", { filename: c.var.t("common.stock"), buffer: "x" } as never)
    return c.body(null)
  })

  it.each([
    ["en", "Stock.xlsx"],
    ["id", "Stok.xlsx"],
    ["ar", "المخزون.xlsx"],
    ["ru", "Запас.xlsx"],
    ["zh", "库存.xlsx"],
    ["ja", "在庫.xlsx"],
    ["fr", "Stock.xlsx"],
    ["sw", "Akiba.xlsx"],
    ["es", "Existencias.xlsx"],
    ["hi", "स्टॉक.xlsx"],
  ])("%s: nama berkas aman di header", async (language, filename) => {
    const res = await app.request("/export", {
      headers: { "Accept-Language": language },
    })
    expect(res.status).toBe(200)
    expect(res.headers.get("Filename")).toMatch(/^[\x20-\x7e]+$/)
    expect(decodeURIComponent(res.headers.get("Filename") ?? "")).toBe(filename)
  })
})

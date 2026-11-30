import { describe, expect, it, afterEach } from "vitest"
import moment from "moment"
import { resolveMomentLocale } from "@/config/moment-locale.js"

describe("moment locale ar", () => {
  afterEach(() => {
    moment.locale("en")
  })

  it("format tanggal untuk query ClickHouse tetap digit Latin", () => {
    moment.locale(resolveMomentLocale("ar"))
    expect(moment("2026-01-01").format("YYYY-MM-DD HH:mm:ss")).toBe("2026-01-01 00:00:00")
  })

  it("nama bulan tetap bahasa Arab", () => {
    moment.locale("ar")
    expect(moment("2026-01-15").format("MMMM")).not.toBe("January")
  })

  it("memetakan header Accept-Language", () => {
    expect(resolveMomentLocale("ar-SA,ar;q=0.9")).toBe("ar")
    expect(resolveMomentLocale("id")).toBe("id")
    expect(resolveMomentLocale(undefined)).toBe("en")
  })
})

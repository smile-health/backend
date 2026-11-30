import { beforeEach, describe, expect, it, vi } from "vitest"

const h = vi.hoisted(() => ({
  execQuery: vi.fn(),
}))

vi.mock("@/common/infrastructure/database/index.js", () => ({
  execQuery: h.execQuery,
}))

import { Hono } from "hono"
import { CommitmentMonitoringQueryParamsSchema } from "@/modules/monitoring/commitment/commitment.schema.js"
import { CommitmentQuery } from "@/modules/monitoring/commitment/commitment.query.js"
import { CommitmentRepository } from "@/modules/monitoring/commitment/commitment.repository.js"
import { CommitmentMonitoringModule } from "@/modules/monitoring/commitment/commitment.module.js"
import { translateCommitment } from "@/modules/monitoring/commitment/commitment.i18n.js"
import {
  COMMITMENT_MONITORING_FEATURE_FLAG,
  commitmentFeatureFlagGuard,
} from "@/modules/monitoring/commitment/commitment.controller.js"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fakeCtx = (vars: Record<string, unknown> = {}): any => ({
  var: {
    language: "en",
    t: (key: string, opts?: { defaultValue?: string }) =>
      opts?.defaultValue ?? key,
    ...vars,
  },
  req: { header: () => undefined },
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const params = (extra: object = {}): any => ({
  year: 2026,
  material_type_id: 1,
  material_ids: [1, 2],
  contract_numbers: ["C-1", "C-2"],
  ...extra,
})

describe("CommitmentMonitoringQueryParamsSchema", () => {
  it("requires year and splits comma separated filters", () => {
    expect(CommitmentMonitoringQueryParamsSchema.safeParse({}).success).toBe(
      false
    )

    const parsed = CommitmentMonitoringQueryParamsSchema.parse({
      year: "2026",
      material_type_id: "1",
      material_ids: "3, 5,x,0",
      contract_numbers: encodeURIComponent("PO/1, PO/2"),
    })

    expect(parsed.year).toBe(2026)
    expect(parsed.material_type_id).toBe(1)
    expect(parsed.material_ids).toEqual([3, 5])
    expect(parsed.contract_numbers).toEqual(["PO/1", "PO/2"])
  })
})

describe("CommitmentQuery", () => {
  const q = new CommitmentQuery()
  const c = fakeCtx()

  it("adds material and contract filters only when they are given", () => {
    const filtered = q.buildCommitmentTotalsQuery(c, params())
    const plain = q.buildCommitmentTotalsQuery(c, { year: 2026 })

    expect(filtered).toContain("{material_ids:Array(Int64)}")
    expect(filtered).toContain("{contract_numbers:Array(String)}")
    expect(plain).not.toContain("{material_ids")
    expect(plain).not.toContain("{contract_numbers")
  })

  it("always scopes stock totals to the resolved program", () => {
    expect(q.buildStockTotalsQuery(c, { year: 2026 })).toContain(
      "program_id = {program_id:Int32}"
    )
  })

  it("builds every endpoint query", () => {
    const builders = [
      q.buildSummaryFinalQuery(c, params()),
      q.buildNationalFinalQuery(c, params()),
      q.buildNeedStocksFinalQuery(c, params()),
      q.buildRealizationTargetFinalQuery(c, params()),
      q.buildProvinceCommitmentQuery(c, params()),
      q.buildMaterialExcelQuery(c, params()),
      q.buildProvinceMaterialExcelQuery(c, params()),
      q.buildYearlyNeedByProvinceMaterialQuery(params()),
      q.buildProvinceNamesQuery(),
    ]

    for (const sql of builders) expect(sql).toMatch(/SELECT/)
  })
})

describe("CommitmentRepository", () => {
  const repo = new CommitmentRepository(new CommitmentQuery())

  beforeEach(() => h.execQuery.mockReset())

  it("resolves program_id from query param, then header, then 1", () => {
    expect(
      repo.resolveProgramId(
        fakeCtx({ programId: 2 }),
        params({ program_id: 7 })
      )
    ).toBe(7)
    expect(repo.resolveProgramId(fakeCtx({ programId: 2 }), params())).toBe(2)
    expect(repo.resolveProgramId(fakeCtx({ programId: -1 }), params())).toBe(1)
  })

  it("passes ClickHouse params and defaults empty results", async () => {
    h.execQuery.mockResolvedValue([])

    expect(
      await repo.getNationalFinal(fakeCtx({ programId: 3 }), params())
    ).toEqual({
      buffer_not_sent: 0,
      buffer_sent: 0,
      allocation_sent: 0,
      allocation_not_sent: 0,
    })
    expect(h.execQuery.mock.calls[0]?.[1]).toEqual({
      year: 2026,
      limit_year: "2026-01-01 00:00:00",
      material_type_id: 1,
      material_ids: [1, 2],
      contract_numbers: ["C-1", "C-2"],
      program_id: 3,
    })
  })
})

describe("CommitmentMonitoringModule", () => {
  const repo = {
    getSummaryFinal: vi.fn(),
    getNationalFinal: vi.fn(),
    getNeedStocksFinal: vi.fn(),
    getRealizationTargetFinal: vi.fn(),
    getProvinceRows: vi.fn(),
    getMaterialExcelRows: vi.fn(),
    getProvinceMaterialExcelRows: vi.fn(),
    getYearlyNeedByProvinceMaterial: vi.fn(),
    getProvinceNames: vi.fn(),
  }
  const excel = { generateExcel: vi.fn(async () => ({ file: "x" })) }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const module = new CommitmentMonitoringModule(repo as any, excel as any)
  const c = fakeCtx()

  it("rounds summary values up and hides non-positive deviations", async () => {
    repo.getSummaryFinal.mockResolvedValue({
      annual_needs_value: 10.2,
      annual_needs_deviation: -4,
      annual_commitment_value: 20,
      annual_commitment_deviation: 1.5,
    })

    expect(await module.getSummary(c, params())).toEqual({
      annual_needs: { value: 11, deviation: null },
      annual_commitment: { value: 20, deviation: 2 },
    })
  })

  it("returns the national chart in the shape the page expects", async () => {
    repo.getNationalFinal.mockResolvedValue({
      buffer_not_sent: 1,
      buffer_sent: 2,
      allocation_sent: 3,
      allocation_not_sent: 4,
    })

    const res = await module.getNational(c, params())
    expect(res.title).toBe("Annual Commitment vs Realization - National Level")
    expect(res.labels).toEqual([""])
    expect(res.datasets.map((d) => d.value)).toEqual([1, 2, 3, 4])
  })

  it("builds realization target flags from the total allocation", async () => {
    repo.getRealizationTargetFinal.mockResolvedValue({
      total_commitment: 100,
      commitment_sent: 30,
      commitment_not_sent: 70,
    })

    const res = await module.getRealizationTarget(c, params())
    expect(res.flags.map((f) => f.quantity)).toEqual([20, 50, 80, 100])
    expect(res.flags[0]?.date).toBe("2026-03-13")
    expect(res.datasets.map((d) => d.value)).toEqual([30, 70])
  })

  it("maps province rows and clamps negative unused values to 0", async () => {
    repo.getProvinceRows.mockResolvedValue([
      {
        is_commitment: 1,
        province_id: "11",
        province_name: "Aceh",
        total_commitment_reguler_dose: 10,
        total_used_reguler_dose: 12,
        total_unused_reguler_dose: -2,
        total_commitment_reguler_vial: 1,
        total_used_reguler_vial: 1,
        total_unused_reguler_vial: 0,
        total_used_buffer_dose: 3,
        total_used_buffer_vial: 1,
        total_yearly_need: 7.4,
      },
    ])

    const res = await module.getProvince(c, params())
    expect(res.data[0]).toMatchObject({
      is_commitment: true,
      province: { id: 11, name: "Aceh" },
      total_unused_reguler_dose: 0,
      total_yearly_need: 8,
    })
  })

  it("merges yearly needs without commitment into the excel province sheet", async () => {
    repo.getMaterialExcelRows.mockResolvedValue([])
    repo.getProvinceMaterialExcelRows.mockResolvedValue([
      {
        province_id: 11,
        province_name: "Aceh",
        material_id: 1,
        material_name: "BCG",
        contract_number: "C-1",
        total_commitment_reguler_dose: 10,
        total_used_reguler_dose: 5,
        total_unused_reguler_dose: 5,
        total_used_buffer_dose: 0,
      },
    ])
    repo.getYearlyNeedByProvinceMaterial.mockResolvedValue([
      { province_id: 11, material_id: 1, material_name: "BCG", need_qty: 9 },
      { province_id: 12, material_id: 2, material_name: "Polio", need_qty: 4 },
    ])
    repo.getProvinceNames.mockResolvedValue([
      { province_id: 12, province_name: "Sumatera Utara" },
    ])

    await module.getExcelExport(c, params())

    const provinceData = excel.generateExcel.mock.calls[0]?.[2]
    expect(provinceData).toEqual([
      expect.objectContaining({ province_id: 11, total_yearly_need: 9 }),
      expect.objectContaining({
        province_id: 12,
        province_name: "Sumatera Utara",
        total_yearly_need: 4,
        total_commitment_reguler_dose: 0,
      }),
    ])
  })
})

describe("translateCommitment", () => {
  it("falls back to the built-in text in the request language", () => {
    const missing = (key: string) => key
    expect(
      translateCommitment(fakeCtx({ language: "id", t: missing }), "stocks")
    ).toBe("Stok")
    expect(
      translateCommitment(fakeCtx({ t: () => "From Tolgee" }), "stocks")
    ).toBe("From Tolgee")
  })
})

describe("commitmentFeatureFlagGuard", () => {
  const appWithFlag = (value: boolean | undefined) => {
    const app = new Hono()
    app.use("*", async (c, next) => {
      c.set("feature-flags", (<T>(key: string, fallback?: T) =>
        key === COMMITMENT_MONITORING_FEATURE_FLAG && value !== undefined
          ? value
          : fallback) as never)
      await next()
    })
    app.use("*", commitmentFeatureFlagGuard)
    app.get("/summary", (c) => c.json({ ok: true }))
    app.onError((err, c) =>
      c.json(
        { message: err.message },
        (err as { statusCode?: number }).statusCode === 403 ? 403 : 500
      )
    )
    return app
  }

  it("lets the request through when the flag is on or unknown", async () => {
    expect((await appWithFlag(true).request("/summary")).status).toBe(200)
    expect((await appWithFlag(undefined).request("/summary")).status).toBe(200)
  })

  it("blocks the request when the flag is explicitly off", async () => {
    expect((await appWithFlag(false).request("/summary")).status).toBe(403)
  })
})

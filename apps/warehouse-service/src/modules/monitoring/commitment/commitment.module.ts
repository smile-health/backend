import { Context } from "hono"
import { CommitmentMonitoringExcel } from "./commitment.excel.js"
import { translateCommitment } from "./commitment.i18n.js"
import { CommitmentRepository } from "./commitment.repository.js"
import {
  CommitmentMonitoringQueryParams,
  CommitmentNationalResponse,
  CommitmentNeedStocksResponse,
  CommitmentProvinceResponse,
  CommitmentRealizationTargetResponse,
  CommitmentSummaryResponse,
} from "./commitment.schema.js"

export class CommitmentMonitoringModule {
  constructor(
    private readonly repo: CommitmentRepository,
    private readonly commitmentExcel: CommitmentMonitoringExcel
  ) {}

  private toCeilInt(value: number | null | undefined): number | null {
    if (value == null) return null

    return Math.ceil(value - 1e-6)
  }

  private toPositiveNumberOrZero(value: number | null | undefined): number {
    const numericValue = Number(value ?? 0)
    return numericValue > 0 ? numericValue : 0
  }

  async getSummary(
    c: Context,
    queryParams: CommitmentMonitoringQueryParams
  ): Promise<CommitmentSummaryResponse> {
    const summary = await this.repo.getSummaryFinal(c, queryParams)

    return {
      annual_needs: {
        value: this.toCeilInt(summary.annual_needs_value) ?? 0,
        deviation:
          summary.annual_needs_deviation != null &&
          summary.annual_needs_deviation > 0
            ? this.toCeilInt(summary.annual_needs_deviation)
            : null,
      },
      annual_commitment: {
        value: this.toCeilInt(summary.annual_commitment_value) ?? 0,
        deviation:
          summary.annual_commitment_deviation != null &&
          summary.annual_commitment_deviation > 0
            ? this.toCeilInt(summary.annual_commitment_deviation)
            : null,
      },
    }
  }

  async getNational(
    c: Context,
    queryParams: CommitmentMonitoringQueryParams
  ): Promise<CommitmentNationalResponse> {
    const national = await this.repo.getNationalFinal(c, queryParams)

    return {
      title: translateCommitment(c, "title_national"),
      labels: [""],
      datasets: [
        {
          label: translateCommitment(c, "buffer_not_sent"),
          value: this.toCeilInt(national.buffer_not_sent) ?? 0,
          color: "#0BA6E0",
        },
        {
          label: translateCommitment(c, "buffer_sent"),
          value: this.toCeilInt(national.buffer_sent) ?? 0,
          color: "#FFC002",
        },
        {
          label: translateCommitment(c, "allocation_sent"),
          value: this.toCeilInt(national.allocation_sent) ?? 0,
          color: "#4FC44D",
        },
        {
          label: translateCommitment(c, "allocation_not_sent"),
          value: this.toCeilInt(national.allocation_not_sent) ?? 0,
          color: "#D9D9D9",
        },
      ],
    }
  }

  async getProvince(
    c: Context,
    queryParams: CommitmentMonitoringQueryParams
  ): Promise<CommitmentProvinceResponse> {
    const provinceRows = await this.repo.getProvinceRows(c, queryParams)

    return {
      title: translateCommitment(c, "title_province"),
      data: provinceRows.map((row) => {
        const provinceId = Number(row.province_id)
        return {
          is_commitment: Boolean(row.is_commitment),
          province: {
            id: provinceId,
            name: row.province_name,
          },
          total_commitment_reguler_dose: Number(
            row.total_commitment_reguler_dose ?? 0
          ),
          total_used_reguler_dose: Number(row.total_used_reguler_dose ?? 0),
          total_unused_reguler_dose: this.toPositiveNumberOrZero(
            row.total_unused_reguler_dose
          ),
          total_commitment_reguler_vial: Number(
            row.total_commitment_reguler_vial ?? 0
          ),
          total_used_reguler_vial: Number(row.total_used_reguler_vial ?? 0),
          total_unused_reguler_vial: this.toPositiveNumberOrZero(
            row.total_unused_reguler_vial
          ),
          total_used_buffer_dose: Number(row.total_used_buffer_dose ?? 0),
          total_used_buffer_vial: Number(row.total_used_buffer_vial ?? 0),
          total_yearly_need: this.toCeilInt(Number(row.total_yearly_need ?? 0)),
        }
      }),
    }
  }

  async getNeedStocks(
    c: Context,
    queryParams: CommitmentMonitoringQueryParams
  ): Promise<CommitmentNeedStocksResponse> {
    const needStocks = await this.repo.getNeedStocksFinal(c, queryParams)

    return {
      title: translateCommitment(c, "title_annual_needs"),
      labels: [""],
      datasets: [
        {
          label: translateCommitment(c, "consumption"),
          value: this.toCeilInt(needStocks.total_consumed) ?? 0,
          color: "#FF6A3D",
        },
        {
          label: translateCommitment(c, "stocks"),
          value: this.toCeilInt(needStocks.total_stock) ?? 0,
          color: "#1F5FD1",
        },
        {
          label: translateCommitment(c, "remaining_annual_needs"),
          value:
            needStocks.total_remaining != null && needStocks.total_remaining > 0
              ? this.toCeilInt(needStocks.total_remaining)
              : null,
          color: "#D9D9D9",
        },
      ],
    }
  }

  async getRealizationTarget(
    c: Context,
    queryParams: CommitmentMonitoringQueryParams
  ): Promise<CommitmentRealizationTargetResponse> {
    const realizationTarget = await this.repo.getRealizationTargetFinal(
      c,
      queryParams
    )

    const commitmentSent = Number(realizationTarget.commitment_sent ?? 0)
    const totalCommitment = Number(realizationTarget.total_commitment ?? 0)
    const commitmentNotSent = totalCommitment - commitmentSent
    const totalAllocation = commitmentSent + commitmentNotSent

    const flags = [
      {
        step: 1,
        date: `${queryParams.year}-03-13`,
        percent: 20,
        quantity: Math.round((20 / 100) * totalAllocation),
      },
      {
        step: 2,
        date: `${queryParams.year}-07-01`,
        percent: 50,
        quantity: Math.round((50 / 100) * totalAllocation),
      },
      {
        step: 3,
        date: `${queryParams.year}-10-19`,
        percent: 80,
        quantity: Math.round((80 / 100) * totalAllocation),
      },
      {
        step: 4,
        date: `${queryParams.year}-12-31`,
        percent: 100,
        quantity: Math.round(totalAllocation),
      },
    ]

    return {
      title: translateCommitment(c, "title_realization_target"),
      flags: flags,
      labels: [""],
      datasets: [
        {
          label: translateCommitment(c, "commitment_sent"),
          value: commitmentSent,
          color: "#35D298",
        },
        {
          label: translateCommitment(c, "commitment_not_sent"),
          value: commitmentNotSent,
          color: "#A7F3D0",
        },
      ],
    }
  }

  async getExcelExport(
    c: Context,
    queryParams: CommitmentMonitoringQueryParams
  ) {
    const [materialRows, provinceMaterialRows, yearlyNeedRows, provinceNames] =
      await Promise.all([
        this.repo.getMaterialExcelRows(c, queryParams),
        this.repo.getProvinceMaterialExcelRows(c, queryParams),
        this.repo.getYearlyNeedByProvinceMaterial(c, queryParams),
        this.repo.getProvinceNames(),
      ])

    const provinceData = this.mergeProvinceWithYearlyNeed(
      provinceMaterialRows,
      yearlyNeedRows,
      provinceNames
    )

    return await this.commitmentExcel.generateExcel(
      c,
      materialRows,
      provinceData
    )
  }

  private mergeProvinceWithYearlyNeed(
    provinceMaterialRows: Array<{
      province_id: number
      province_name: string
      material_id: number
      material_name: string
      contract_number: string | null
      total_commitment_reguler_dose: number
      total_used_reguler_dose: number
      total_unused_reguler_dose: number
      total_used_buffer_dose: number
    }>,
    yearlyNeedRows: Array<{
      province_id: number
      material_id: number
      material_name: string
      need_qty: number
    }>,
    provinceNames: Array<{
      province_id: number
      province_name: string
    }>
  ) {
    const provinceNamesMap = new Map<number, string>()
    for (const p of provinceNames) {
      provinceNamesMap.set(Number(p.province_id), p.province_name)
    }

    const grouped = new Map<
      string,
      {
        province_id: number
        province_name: string
        material_id: number
        material_name: string
        contract_number: string
        total_commitment_reguler_dose: number
        total_used_buffer_dose: number
        total_used_reguler_dose: number
        total_unused_reguler_dose: number
      }
    >()

    for (const row of provinceMaterialRows) {
      const key = `${row.province_id}-${row.material_id}`
      const existing = grouped.get(key)

      if (!existing || Number(row.total_commitment_reguler_dose) > 0) {
        grouped.set(key, {
          province_id: Number(row.province_id),
          province_name: row.province_name,
          material_id: Number(row.material_id),
          material_name: row.material_name,
          contract_number: row.contract_number || "",
          total_commitment_reguler_dose: Number(
            row.total_commitment_reguler_dose ?? 0
          ),
          total_used_buffer_dose: Number(row.total_used_buffer_dose ?? 0),
          total_used_reguler_dose: Number(row.total_used_reguler_dose ?? 0),
          total_unused_reguler_dose: Number(row.total_unused_reguler_dose ?? 0),
        })
      }
    }

    const results: Array<{
      province_id: number
      province_name: string
      material_name: string
      contract_number: string
      total_yearly_need: number | null
      total_commitment_reguler_dose: number
      total_used_buffer_dose: number
      total_used_reguler_dose: number
      total_unused_reguler_dose: number
    }> = []

    const matchedKeys = new Set<string>()

    for (const item of grouped.values()) {
      const yearlyNeed = yearlyNeedRows.find(
        (need) =>
          Number(need.province_id) === item.province_id &&
          Number(need.material_id) === item.material_id
      )

      if (yearlyNeed) {
        matchedKeys.add(`${item.province_id}-${item.material_id}`)
      }

      results.push({
        province_id: item.province_id,
        province_name: item.province_name,
        material_name: item.material_name,
        contract_number: item.contract_number,
        total_yearly_need: yearlyNeed ? Number(yearlyNeed.need_qty) : null,
        total_commitment_reguler_dose: item.total_commitment_reguler_dose,
        total_used_buffer_dose: item.total_used_buffer_dose,
        total_used_reguler_dose: item.total_used_reguler_dose,
        total_unused_reguler_dose: item.total_unused_reguler_dose,
      })
    }

    for (const yearlyNeed of yearlyNeedRows) {
      const key = `${yearlyNeed.province_id}-${yearlyNeed.material_id}`
      if (!matchedKeys.has(key) && !grouped.has(key)) {
        const provinceName =
          provinceNamesMap.get(Number(yearlyNeed.province_id)) ?? ""
        results.push({
          province_id: Number(yearlyNeed.province_id),
          province_name: provinceName,
          material_name: yearlyNeed.material_name,
          contract_number: "",
          total_yearly_need: Number(yearlyNeed.need_qty),
          total_commitment_reguler_dose: 0,
          total_used_buffer_dose: 0,
          total_used_reguler_dose: 0,
          total_unused_reguler_dose: 0,
        })
      }
    }

    return results.sort((a, b) => a.province_id - b.province_id)
  }
}

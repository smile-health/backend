import { describe, expect, test } from "bun:test";
import { readFileSync } from "fs";
import { join } from "path";
import BaseTemplate from "../excel/index.js";
import { PROCESSOR } from "../excel/types.js";
import i18n from "../i18n.js";

const load = (lang: string) =>
  JSON.parse(
    readFileSync(new URL(`../lang/${lang}.json`, import.meta.url), "utf-8")
  );
for (const lang of ["en", "id", "ar", "ru", "zh", "ja", "fr", "sw", "es", "hi"])
  i18n.addResourceBundle(lang, "translation", load(lang), true, true);

const template = (name: string) =>
  join(import.meta.dir, "../../../apps/core/public/templates", name);

class Template extends BaseTemplate {
  language = () => this.lang;
}

async function* rows() {
  yield { id: 1, name: "x" };
}

describe("ExcelTemplate language fallback", () => {
  for (const lang of ["ar", "ru", "zh", "ja", "fr", "sw", "es"])
    for (const processor of [PROCESSOR.XLSXPOPULATE, PROCESSOR.EXCELJS])
      test(`${lang} uses the English template and finds its sheets (processor ${processor})`, async () => {
        const excel = new Template(undefined, undefined, processor);
        await excel.loadFromFile(template(`user/user_template_${lang}.xlsx`));
        expect(excel.language()).toBe("en");
        const sheet = i18n.getFixedT(lang)("user.sheet.list_program");
        expect(sheet).not.toBe("user.sheet.list_program");
        await excel.populateMasterData(sheet, rows() as never);
      });

  test("id keeps its own template", async () => {
    const excel = new Template(undefined, undefined, PROCESSOR.XLSXPOPULATE);
    await excel.loadFromFile(template("user/user_template_id.xlsx"));
    expect(excel.language()).toBe("id");
  });
});

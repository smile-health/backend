import { describe, expect, test } from "bun:test";
import { Hono } from "hono";
import { join } from "path";
import {
  contentDisposition,
  headerFilename,
  setAttachmentHeaders,
} from "../attachment.js";
import { mergeTranslations } from "../i18n.js";
import { resolveLanguage } from "../language.js";
import { RequestMiddleware } from "../middlewares/request.middleware.js";
import { formatPeriodName } from "../utils.js";

describe("resolveLanguage", () => {
  test.each([
    [undefined, "en"],
    ["", "en"],
    ["en", "en"],
    ["ID", "id"],
    ["ar-SA,ar;q=0.9", "ar"],
    ["ru-RU", "ru"],
    ["zh-CN,zh;q=0.9", "zh"],
    ["ja-JP,ja;q=0.9", "ja"],
    ["fr-FR,fr;q=0.9", "fr"],
    ["xx", "en"],
    ["sw-KE,sw;q=0.9", "sw"],
    ["es-ES,es;q=0.9", "es"],
    ["hi-IN,hi;q=0.9", "hi"],
    ["*", "en"],
  ])("%p -> %p", (header, language) => {
    expect(resolveLanguage(header)).toBe(language as never);
  });
});

describe("RequestMiddleware language", () => {
  const app = new Hono();
  app.use("*", new RequestMiddleware().handle);
  app.get("/x", async (c) => {
    await new Promise((resolve) =>
      setTimeout(resolve, Number(c.req.query("wait")))
    );
    return c.text(`${c.var.language}:${c.var.t("common.stock")}`);
  });
  const get = async (language: string, wait: number) =>
    (
      await app.request(`/x?wait=${wait}`, {
        headers: { "Accept-Language": language },
      })
    ).text();

  test("does not leak between concurrent requests", async () => {
    expect(
      await Promise.all([
        get("ru", 20),
        get("ar", 10),
        get("id", 5),
        get("en", 0),
      ])
    ).toEqual(["ru:Запас", "ar:المخزون", "id:Stok", "en:Stock"]);
  });
});

describe("attachment headers", () => {
  test("keeps ASCII file names unchanged", () => {
    expect(headerFilename("Stock 100%_en.xlsx")).toBe("Stock 100%_en.xlsx");
    expect(contentDisposition("Stock_en.xlsx")).toBe(
      'attachment; filename="Stock_en.xlsx"'
    );
  });

  test.each(["Запас 1_ru.xlsx", "库存 1_zh.xlsx", "在庫 1_ja.xlsx", "Réception 1_fr.xlsx", "Inventario físico 1_es.xlsx", "स्टॉक 1_hi.xlsx", "المخزون 1_ar.xlsx"])("encodes %s", (name) => {
    const headers = new Headers();
    setAttachmentHeaders(headers, name);
    expect(decodeURIComponent(headers.get("Filename")!)).toBe(name);
    const encoded = headers.get("Content-Disposition")!.split("UTF-8''")[1];
    expect(decodeURIComponent(encoded)).toBe(name);
  });
});

test("formatPeriodName keeps Latin digits", () => {
  for (const language of ["en", "id", "ar", "ru", "zh", "ja", "fr", "sw", "es", "hi"])
    expect(formatPeriodName(5, 2026, language)).toContain("2026");
});

test("mergeTranslations lets Tolgee win and fills missing keys", () => {
  expect(
    mergeTranslations(
      { a: { b: "local", c: "local" }, d: "local" },
      { a: { b: "tolgee", c: null }, e: "tolgee" }
    )
  ).toEqual({ a: { b: "tolgee", c: "local" }, d: "local", e: "tolgee" });
});

describe("Tolgee", () => {
  const load = async (tags: string[]) => {
    const server = Bun.serve({
      port: 0,
      fetch(req) {
        const { pathname } = new URL(req.url);
        if (pathname.endsWith("/languages"))
          return Response.json({
            _embedded: { languages: tags.map((tag) => ({ tag })) },
          });
        const tag = pathname.split("/").pop()!;
        return Response.json({ [tag]: { common: { stock: `T-${tag}` } } });
      },
    });
    const script = `
      import i18n from ${JSON.stringify(join(import.meta.dir, "../i18n.ts"))};
      const out = {};
      for (const l of ["en","id","ar","ru"]) {
        const t = await i18n.cloneInstance().changeLanguage(l);
        out[l] = [t("common.stock"), t("common.all")];
      }
      console.log("OUT" + JSON.stringify(out));
      process.exit(0);`;
    const child = Bun.spawn(["bun", "-e", script], {
      env: {
        ...process.env,
        TOLGEE_URL: server.url.origin,
        TOLGEE_PROJECT_ID: "1",
        TOLGEE_API_KEY: "test",
      },
    });
    const output = await new Response(child.stdout).text();
    server.stop(true);
    return JSON.parse(output.split("OUT")[1].split("\n")[0]);
  };

  test("ru falls back to English while Tolgee has no ru", async () => {
    const out = await load(["en", "id", "ar"]);
    expect(out.ru).toEqual(out.en);
    expect(out.en[0]).toBe("T-en");
    expect(out.ar).toEqual(["T-ar", "الكل"]);
  });

  test("ru follows Tolgee once the language exists", async () => {
    expect((await load(["en", "id", "ar", "ru"])).ru).toEqual(["T-ru", "Все"]);
  });
});

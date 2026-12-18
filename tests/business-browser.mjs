import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
async function decode(bytes, format) {
  const { prepareZXingModule, readBarcodes } = await import(
    "zxing-wasm/reader"
  );
  const wasmBinary = await fs.readFile(
    require.resolve("zxing-wasm/reader/zxing_reader.wasm"),
  );
  prepareZXingModule({ overrides: { wasmBinary } });
  const items = await readBarcodes(bytes, { formats: [format] });
  assert.equal(items.length, 1, "Scanner should recognize one symbol");
  return items[0].text;
}
export async function businessBrowser(page, route) {
  const download = async (name) => {
    const dl = page.waitForEvent("download", { timeout: 30000 });
    await page.getByRole("button", { name, exact: true }).click();
    return fs.readFile(await (await dl).path());
  };
  const qr = route.includes("google-review"),
    schema = route.includes("schema"),
    batch = route.includes("label");
  const preview = page.locator(".code-preview");
  const expected = qr
    ? "https://g.page/r/TestExample/review"
    : batch
      ? "000123"
      : "JOB-100\nBIN-A4";
  if (schema) {
    await page.getByLabel("Business type").selectOption("Plumber");
    await page.getByLabel("Public business name").fill("River & Sons");
    await page.getByLabel("Street address").fill("1 Example Street");
    await page.getByLabel("City", { exact: true }).fill("Salem");
    await page.getByLabel("Opening hours").selectOption("yes");
    const data = JSON.parse((await download("Download JSON")).toString());
    assert.equal(data.name, "River & Sons");
    assert.equal(data["@type"], "Plumber");
    assert.equal(data.openingHoursSpecification[0].dayOfWeek.length, 5);
    assert.ok(
      (await preview.locator("pre").textContent()).includes(
        JSON.stringify(data, null, 2),
      ),
    );
  } else {
    if (qr) {
      const field = page.getByLabel("Google review link or Place ID");
      await field.fill("https://example.com");
      assert.ok(
        await page.getByRole("button", { name: "Download PNG" }).isDisabled(),
      );
      await field.fill(expected);
      await page.getByLabel("Business name (optional)").fill("River & Sons");
    } else if (batch) {
      await page
        .getByLabel("Item codes", { exact: false })
        .fill(expected + "\nPART-B");
      await page.getByLabel("Copies per item").fill("7");
      await page.locator(".code-tile").nth(13).waitFor();
    } else {
      await page.getByLabel("Text to encode").fill(expected);
      await page.getByLabel("Error correction level").selectOption("3");
    }
    const check = async (format) => {
      await preview.locator("img").first().waitFor();
      const src = await preview.locator("img").first().getAttribute("src");
      const bytes = Buffer.from(src.split(",")[1], "base64");
      assert.equal(await decode(bytes, format), expected);
      if (!batch) assert.ok(bytes.equals(await download("Download PNG")));
    };
    await check(qr ? "QRCode" : batch ? "Code128" : "PDF417");
    if (batch) {
      await page.getByLabel("Barcode type").selectOption("code39");
      await check("Code39Std");
    }
    const file = await download("Download PDF");
    assert.ok(file.toString("latin1").startsWith("%PDF-"));
    assert.equal(
      file.toString("latin1").match(/\/Type \/Page\b/g).length,
      batch ? 2 : 1,
    );
    await fs.writeFile(".qa/" + route.split("/")[1] + ".pdf", file);
    await page.emulateMedia({ media: "print" });
    assert.ok(await page.locator(".code-tile").first().isVisible());
    assert.equal(await page.locator(".code-inputs").isVisible(), false);
    await page.emulateMedia({ media: "screen" });
  }
  await page.setViewportSize({ width: 360, height: 800 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    route,
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
}

import test from "node:test";
import assert from "node:assert/strict";
import { schema, reviewURL, labels, payload } from "../lib/generator-data";
import { tradeCharts } from "../lib/charts/trade-reference";
import { businessGenerators } from "../lib/business-generators";
import { industries, industryTools } from "../lib/industries";
import { findTool } from "../lib/registry";

test("Google QR validates host boundaries and accepts review links and Place IDs", () => {
  const destination = "https://g.page/r/Example123/review";
  assert.equal(reviewURL(" " + destination + " "), destination);
  assert.equal(
    reviewURL("ChIJTestExampleLocation"),
    "https://search.google.com/local/writereview?placeid=ChIJTestExampleLocation",
  );
  for (const link of [
    "",
    "https://g.page.fake.tld/r/test/review",
    "https://anything@g.page/r/test/review",
    "javascript:alert(1)",
    "https://search.google.com/local/writereview?placeid=",
    "http://g.page/r/test/review",
  ])
    assert.throws(() => reviewURL(link));
});
test("business schema preserves strings safely and validates location and hours", () => {
  const v = {
    type: "Plumber",
    name: 'A & "B" </script>',
    website: "https://example.org/shop#top",
    street: "2 Main",
    city: "Pune",
    country: "in",
    hours: "yes",
    Monday: "yes",
    open: "08:30",
    close: "17:30",
  };
  const value = schema(v);
  assert.ok(!value.includes("<"));
  const data = JSON.parse(value);
  assert.equal(data.name, v.name);
  assert.equal(data.address.addressCountry, "IN");
  assert.equal(data["@id"], "https://example.org/shop#business");
  assert.equal(data.telephone, undefined);
  assert.deepEqual(data.openingHoursSpecification[0].dayOfWeek, [
    "https://schema.org/Monday",
  ]);
  const invalidInputs: Record<string, string>[] = [
    { street: "" },
    { city: " " },
    { website: "javascript:alert(1)" },
    { image: "data:image/png,123" },
    { Monday: "no" },
    { close: "08:00" },
    { country: "India" },
    { type: "fake" },
  ];
  for (const invalid of invalidInputs)
    assert.throws(() => schema({ ...v, ...invalid }));
});
test("label batches preserve identifiers, counts and Code 39 character limits", () => {
  assert.deepEqual(labels("001\r\n\nab-7", "code128", 2), [
    "001",
    "001",
    "ab-7",
    "ab-7",
  ]);
  assert.equal(labels("ABC", "code39", 100).length, 100);
  for (const bad of [" 00", "1\t2", "", "lowercase", "A*B", "X".repeat(33)])
    assert.throws(() => labels(bad, "code39", 1));
  for (const copies of [0, 51, 1.2, NaN])
    assert.throws(() => labels("A\nB", "code128", copies));
  assert.equal(payload("one\ntwo"), "one\ntwo");
  for (const v of ["\t", " ", "A".repeat(801), "à"])
    assert.throws(() => payload(v));
});
test("ten resources have unique industry links and related resources", () => {
  const hub = new Set(
    Object.values(industries)
      .flatMap(industryTools)
      .map((t) => t.slug),
  );
  const items = [...tradeCharts, ...businessGenerators];
  assert.equal(new Set(items.map((t) => t.id)).size, 10);
  for (const item of items) {
    assert.ok(hub.has(item.id));
    assert.ok(findTool(item.id)!.related.length >= 2);
    assert.ok(item.sources.length);
  }
});
test("trade reference rows preserve supplier values and calculated unit equivalents", () => {
  const rows = (slug: string, index = 0) =>
    tradeCharts.find((t) => t.id === slug + "-chart")!.tables[index].rows;
  assert.deepEqual(rows("roller-chain-size")[2], [
    "#40-1",
    "0.500",
    "0.312",
    "0.312",
  ]);
  assert.deepEqual(rows("roller-chain-size", 1)[3], [
    "#41-1",
    "12.700",
    "6.350",
    "7.772",
  ]);
  assert.deepEqual(rows("v-belt-size")[0], [
    "A",
    "1/2",
    "5/16",
    "12.700",
    "7.938",
  ]);
  assert.deepEqual(rows("hydraulic-hose-size")[3], [
    "-6",
    "3/8",
    "9.525",
    "10",
  ]);
  assert.deepEqual(rows("rivet-size")[2].slice(0, 4), [
    "1/8",
    "3.175",
    "#30",
    "0.030 – 0.187",
  ]);
  assert.deepEqual(rows("bolt-to-wrench-size")[4], [
    "1/2",
    "3/4",
    "19.050",
    "7/8",
  ]);
  assert.equal(
    rows("janka-wood-hardness")
      .find((row) => row[0] === "Hard Maple")
      ?.at(-1),
    "112.4%",
  );
});

// Self-check for the validator + examples. Run: node social-templates/check.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { validate } from "./render.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ok = { type: "hub", layout: "grid", format: "Workshop", title: "Pitch deck clinic", date: "2027-02-04", time: "18:00", url: "lu.ma/x", online: true };
assert.deepEqual(validate(ok), []);
assert.ok(validate({ ...ok, type: "party" }).some((e) => e.includes("type")));
assert.ok(validate({ ...ok, layout: "spotlight" }).some((e) => e.includes("speakers")));
assert.ok(validate({ ...ok, title: "x".repeat(45) }).some((e) => e.includes("max 44")));
assert.ok(validate({ ...ok, date: "04-02-2027" }).some((e) => e.includes("date")));
const { online, ...noPlace } = ok;
assert.ok(validate(noPlace).some((e) => e.includes("venue")));
assert.deepEqual(validate({ ...noPlace, city: "Barcelona" }), []);
const { time, ...noTime } = ok;
assert.deepEqual(validate(noTime), []);
assert.deepEqual(validate({ ...ok, layout: "spotlight", speakers: [{ name: "Ana", role: "CEO", photo: "a.jpg", cutout: false }] }), []);
assert.ok(validate({ ...ok, speakers: [{ role: "CEO" }] }).some((e) => e.includes("speakers[0].name")));
assert.ok(validate({ ...ok, speakers: [1, 2, 3, 4].map((i) => ({ name: "S" + i })) }).some((e) => e.includes("max 3")));
assert.ok(validate({ ...ok, speakers: [{ name: "A", age: 3 }] }).some((e) => e.includes("unknown field")));
for (const f of readdirSync(join(HERE, "examples")).filter((f) => f.endsWith(".json")))
  assert.deepEqual(validate(JSON.parse(readFileSync(join(HERE, "examples", f), "utf8"))), [], f);
console.log("ok");

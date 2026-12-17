import test, { before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { neon } from "@neondatabase/serverless";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("TEST_DATABASE_URL is missing");
process.env.DATABASE_URL = url;

// Only the session is faked; kerkesat.ts, db.ts and route.ts are real.
const fakeLejet =
  "data:text/javascript,export async function profiliIm() { return globalThis.testProfile }";
const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./lejet")
      return { url: fakeLejet, format: "module", shortCircuit: true };
    let target;
    if (specifier === "./db") target = new URL("lib/db.ts", src);
    if (specifier === "@/lib/kerkesat")
      target = new URL("lib/kerkesat.ts", src);
    if (target)
      return {
        url: target.href,
        format: "module-typescript",
        shortCircuit: true,
      };
    return nextResolve(specifier, context);
  },
});

const sql = neon(url);
let POST;
const driton = { id: "test-driton", emri: "Dritoni", roli: "shofer" };
const ben = { id: "test-ben", emri: "Beni", roli: "shofer" };
const riders = ["test-dea", "test-arta"];

async function cleanup() {
  await sql`DELETE FROM njoftimet WHERE kerkesa_id IN
    (SELECT id FROM kerkesat WHERE udhetim_id IN ('900007', '900009'))`;
  await sql`DELETE FROM kerkesat WHERE udhetim_id IN ('900007', '900009')`;
  await sql`DELETE FROM udhetimet WHERE id IN ('900007', '900009')`;
  await sql`DELETE FROM profilet WHERE github_id IN
    ('test-driton', 'test-ben', 'test-dea', 'test-arta')`;
}

// U7 belongs to Driton (one seat), U9 belongs to Ben. K1 and K2 are pending.
async function seed() {
  await cleanup();
  for (const p of [driton, ben]) {
    await sql`INSERT INTO profilet (github_id, emri, roli) VALUES (${p.id}, ${p.emri}, ${p.roli})`;
  }
  for (const id of riders) {
    await sql`INSERT INTO profilet (github_id, emri) VALUES (${id}, ${id})`;
  }
  for (const [id, owner] of [
    ["900007", driton.id],
    ["900009", ben.id],
  ]) {
    await sql`INSERT INTO udhetimet (id, nisja, destinacioni, ora, vendtakimi, vende, shofer_id)
      VALUES (${id}, 'Gjilan', 'AAB', '08:00', 'Qendra', 1, ${owner})`;
  }
  const ids = [];
  for (const rider of riders) {
    const rows = await sql`INSERT INTO kerkesat (udhetim_id, udhetar_id)
      VALUES ('900007', ${rider}) RETURNING id`;
    ids.push(rows[0].id);
  }
  return { k1: ids[0], k2: ids[1] };
}

async function accept(profile, requestId) {
  globalThis.testProfile = profile;
  const res = await POST(new Request("http://test.local"), {
    params: Promise.resolve({ id: String(requestId) }),
  });
  return res.status;
}

async function state(requestId) {
  const rows = await sql`SELECT k.statusi, u.vende FROM kerkesat k
    JOIN udhetimet u ON u.id = k.udhetim_id WHERE k.id = ${requestId}`;
  return { statusi: rows[0].statusi, vende: rows[0].vende };
}

let ids;
before(async () => {
  ({ POST } = await import(
    new URL("app/api/kerkesat/[id]/pranim/route.ts", src).href
  ));
});
beforeEach(async () => {
  ids = await seed();
});
after(cleanup);

test("owner accepts K2 and one seat is used", async () => {
  assert.equal(await accept(driton, ids.k2), 200);
  assert.deepEqual(await state(ids.k2), { statusi: "e_pranuar", vende: 0 });
});

test("K2 gets 409 after K1 takes the last seat", async () => {
  assert.equal(await accept(driton, ids.k1), 200);
  assert.equal(await accept(driton, ids.k2), 409);
  assert.deepEqual(await state(ids.k2), { statusi: "ne_pritje", vende: 0 });
});

test("another driver gets 403 and nothing changes", async () => {
  assert.equal(await accept(ben, ids.k2), 403);
  assert.deepEqual(await state(ids.k2), { statusi: "ne_pritje", vende: 1 });
});

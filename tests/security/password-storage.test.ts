import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { hashPassword, verifyPassword } from "serverless-crypto-utils";
import { report } from "./helpers.ts";

const seed = readFileSync(
  new URL("../../database/seeds/sandbox/0001_seed_initial_data.sql", import.meta.url),
  "utf8",
);
const seedHashes = [...seed.matchAll(/'(\d+\.[\w-]+\.[\w-]+)'/g)].map((m) => m[1]);

test("Recursos 1 e 2 - armazenamento de senha", async (t) => {
  await t.test("ID 1: senha armazenada como hash (não texto puro)", async () => {
    const pw = "Zambo@2024";
    const h = await hashPassword(pw);
    assert.notEqual(h, pw);
    assert.ok(!h.includes(pw));
    const [iter, salt, digest] = h.split(".");
    report("1", "recursos", `PASSOU - hash PBKDF2 (formato iteracoes.salt.digest): iter=${iter}, salt=${salt.length} chars, digest=${digest.length} chars. NAO é SHA1 puro (é mais forte).`);
  });

  await t.test("ID 1: hash NÃO é SHA1 (40 hex) e usa salt aleatório", async () => {
    const a = await hashPassword("Zambo@2024");
    const b = await hashPassword("Zambo@2024");
    assert.notEqual(a, b);
    assert.doesNotMatch(a, /^[a-f0-9]{40}$/i);
    report("1", "recursos", "mesma senha gera hashes distintos (salt unico) -> resiste a rainbow table");
  });

  await t.test("ID 2: todos os hashes do seed são lidos corretamente", async () => {
    assert.ok(seedHashes.length > 0, "nenhum hash no seed");
    for (const h of seedHashes) {
      assert.equal(await verifyPassword("zambo2024", h), true);
      assert.equal(await verifyPassword("senha-errada", h), false);
    }
    report("2", "recursos", `PASSOU - ${seedHashes.length} hash(es) do seed verificados (senha correta aceita, errada rejeitada)`);
  });
});

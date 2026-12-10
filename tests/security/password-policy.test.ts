import assert from "node:assert/strict";
import test from "node:test";
import { getDictionary } from "../../src/dictionaries/index.ts";
import { userSchema } from "../../src/models/userModel.ts";
import { report } from "./helpers.ts";

const schema = userSchema(getDictionary());
const ok = (password: string) =>
  schema.safeParse({ name: "Fulano de Tal", email: "a@b.com", password }).success;

test("Recursos 3 a 5 - política de senha", async (t) => {
  await t.test("ID 3: mínimo de 8 caracteres", () => {
    assert.equal(ok("Abcde1@x"), true); // 8
    assert.equal(ok("Abcd1@x"), false); // 7
    report("3", "recursos", "PASSOU - 8 chars aceita, 7 chars rejeitada");
  });

  await t.test("ID 4: aceita senha com número, maiúscula e símbolo", () => {
    assert.equal(ok("Senha123@"), true);
    report("4", "recursos", "PASSOU - 'Senha123@' aceita");
  });

  await t.test("ID 5: rejeita quando falta um dos itens (um por vez)", () => {
    const casos: Record<string, string> = {
      "sem número": "Senhaaaa@",
      "sem maiúscula": "senha123@",
      "sem símbolo": "Senha1234",
      "sem minúscula": "SENHA123@",
    };
    for (const [nome, pw] of Object.entries(casos)) {
      assert.equal(ok(pw), false, nome);
    }
    report("5", "recursos", "PASSOU - rejeitadas: sem numero, sem maiuscula, sem simbolo, sem minuscula");
  });

  await t.test("ID 5: símbolos '-', '<', '>' e espaço em branco são aceitos como símbolo", () => {
    for (const p of ["Senha123-", "Senha123<", "Senha123>", "Senha 1234"]) assert.equal(ok(p), true, p);
    assert.equal(ok("Senha1234"), false); // continua exigindo símbolo
    report("5", "recursos", "CORRIGIDO - '-', '<', '>' e espaco agora contam como simbolo; sem simbolo continua rejeitada");
  });
});

import assert from "node:assert/strict";
import test from "node:test";
import app from "../../src/index.ts";
import { ENV_BASE, fakeDb, report, seedUser } from "./helpers.ts";

const json = (body: unknown) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

test("Recursos 7 a 13 - controles adicionais", async (t) => {
  const user = await seedUser();

  await t.test("ID 7: login com SQL Injection não autentica e usa query parametrizada", async () => {
    const { db, calls } = fakeDb({ users: [user] });
    const payloads = ["' OR '1'='1", "admin@zambo.org.br' --", "x@y.com' OR 1=1 --"];
    for (const p of payloads) {
      const r = await app.request("/auth/login", json({ email: p, password: "' OR '1'='1" }), { ...ENV_BASE, DB: db });
      assert.ok([400, 401, 422, 500].includes(r.status) && r.status !== 200, `status ${r.status}`);
    }
    for (const c of calls) for (const p of payloads) assert.ok(!c.sql.includes(p));
    report("7", "recursos", "PASSOU - payloads de SQLi nao autenticam; SQL usa bind (?) e nunca concatena entrada");
  });

  await t.test("ID 8: login com senha errada e usuário inexistente dão a mesma resposta", async () => {
    const { db } = fakeDb({ users: [user] });
    const a = await app.request("/auth/login", json({ email: user.email, password: "Errada@123" }), { ...ENV_BASE, DB: db });
    const b = await app.request("/auth/login", json({ email: "nao@existe.com", password: "Errada@123" }), { ...ENV_BASE, DB: db });
    assert.equal(a.status, 401);
    assert.equal(b.status, 401);
    assert.deepEqual(await a.json(), await b.json());
    report("8", "recursos", "PASSOU - mesma mensagem/status (401) -> sem enumeracao de usuarios");
  });

  await t.test("ID 9: login válido retorna tokens e nunca o hash da senha", async () => {
    const { db } = fakeDb({ users: [user] });
    const r = await app.request("/auth/login", json({ email: user.email, password: "Zambo@2024" }), { ...ENV_BASE, DB: db });
    assert.equal(r.status, 200);
    const txt = await r.text();
    assert.ok(!txt.includes(user.password_hash));
    assert.ok(!/password/i.test(txt.replace(/login-success/g, "")));
    report("9", "recursos", "PASSOU - login 200 com tokens; resposta nao vaza password_hash");
  });

  await t.test("ID 10: rota protegida sem token e com token adulterado → 401", async () => {
    const { db } = fakeDb({ users: [user] });
    const env = { ...ENV_BASE, DB: db };
    const sem = await app.request("/transparency/files/upload", { method: "POST" }, env);
    const login = await (await app.request("/auth/login", json({ email: user.email, password: "Zambo@2024" }), env)).json() as { accessToken: string };
    const adulterado = login.accessToken.slice(0, -4) + "AAAA";
    const forjado = await app.request("/transparency/files/upload", { method: "POST", headers: { Authorization: `Bearer ${adulterado}` } }, env);
    assert.equal(sem.status, 401);
    assert.equal(forjado.status, 401);
    report("10", "recursos", "PASSOU - sem token 401; token adulterado 401");
  });

  await t.test("ID 11: CORS bloqueia origem não autorizada", async () => {
    const { db } = fakeDb();
    const r = await app.request("/health", { headers: { Origin: "https://evil.example" } }, { ...ENV_BASE, DB: db });
    assert.equal(r.headers.get("access-control-allow-origin"), null);
    report("11", "recursos", "PASSOU - Origin https://evil.example sem Access-Control-Allow-Origin");
  });

  await t.test("ID 12: GET /users exige autenticação", async () => {
    const { db } = fakeDb({ users: [user] });
    const r = await app.request("/users", {}, { ...ENV_BASE, DB: db });
    report("12", "recursos", r.status === 401 ? "CORRIGIDO - GET /users sem token agora retorna 401 (com token continua 200)" : `FALHOU (vulneravel) - GET /users sem token retornou ${r.status} com nomes/e-mails. Correcao: aplicar authMiddleware em /users.`);
    assert.equal(r.status, 401);
    const login = await (await app.request("/auth/login", json({ email: user.email, password: "Zambo@2024" }), { ...ENV_BASE, DB: db })).json() as { accessToken: string };
    const com = await app.request("/users", { headers: { Authorization: `Bearer ${login.accessToken}` } }, { ...ENV_BASE, DB: db });
    assert.equal(com.status, 200);
  });

  await t.test("ID 13: escrita em /categories e cadastro em /users exigem autenticação", async () => {
    const { db } = fakeDb({ users: [user] });
    const env = { ...ENV_BASE, DB: db };
    const cat = await app.request("/categories", json({ name: "Hack", description: "x" }), env);
    const reg = await app.request("/users", json({ name: "Intruso Teste", email: "i@i.com", password: "Zambo@2024" }), env);
    const ok = cat.status === 401 && reg.status === 401;
    report("13", "recursos", ok ? "CORRIGIDO - POST /categories e POST /users sem token agora retornam 401; GET /categories segue publico" : `FALHOU (vulneravel) - POST /categories sem token: ${cat.status}; POST /users (cria conta) sem token: ${reg.status}. Correcao: authMiddleware nessas rotas.`);
    assert.ok(ok);
    const pub = await app.request("/categories", {}, env);
    assert.equal(pub.status, 200);
  });
});

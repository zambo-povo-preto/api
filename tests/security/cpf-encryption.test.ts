import assert from "node:assert/strict";
import test from "node:test";
import { createAttachmentMetadata as create } from "../../src/models/attachmentModel.ts";
import { sanitizeIssuerDocForPublic } from "../../src/helpers/transparencySerializers.ts";
import { decryptField, blindIndex } from "../../src/helpers/fieldEncryption.ts";
import { ENV_BASE, fakeDb, report } from "./helpers.ts";

const CPF = "479.343.258-19";

test("Recursos 6 - CPF cifrado no banco", async (t) => {
  await t.test(
    "ID 6: valor gravado em issuer_doc não é o CPF em texto puro",
    async () => {
      const { db, calls } = fakeDb();
      await create(
        { name: "nf.pdf", objectKey: "k", contentType: "application/pdf", size: 1, attachmentType: "invoice", issuerName: "Fulana", issuerDoc: CPF },
        { ...ENV_BASE, DB: db } as never,
      );
      const gravado = calls.find((c) => /INSERT INTO document_attachments/.test(c.sql))?.params[10];
      const plain = gravado === CPF;
      report("6", "recursos", plain ? `FALHOU (vulneravel) - CPF gravado em texto puro no banco: '${gravado}'. Correcao: cifrar com AES-GCM antes do INSERT e decifrar na leitura.` : "PASSOU - CPF gravado cifrado (AES-GCM, prefixo enc:v1:), nao legivel no banco");
      assert.notEqual(gravado, CPF);
      assert.match(String(gravado), /^enc:v1:/);
      assert.ok(!String(gravado).includes("479"));
      assert.equal(await decryptField(String(gravado), ENV_BASE.ENCRYPTION_SECRET), CPF);
      assert.equal(calls.find((c) => /INSERT INTO document_attachments/.test(c.sql))?.params[15], await blindIndex(CPF, ENV_BASE.ENCRYPTION_SECRET));
    },
  );

  await t.test("ID 6: decifrar devolve o CPF; cifras diferentes; texto puro antigo é lido", async () => {
    const { encryptField } = await import("../../src/helpers/fieldEncryption.ts");
    const s = ENV_BASE.ENCRYPTION_SECRET;
    const a = await encryptField(CPF, s);
    const b = await encryptField(CPF, s);
    assert.notEqual(a, b);
    assert.equal(await decryptField(a, s), CPF);
    assert.equal(await decryptField(CPF, s), CPF);
    await assert.rejects(decryptField(a, "outra-chave-qualquer-0000000000000"));
    report("6", "recursos", "PASSOU - roundtrip decifra o CPF; IV aleatorio; chave errada falha; linhas antigas em texto puro continuam legiveis");
  });

  await t.test("ID 6: API pública não expõe CPF (mascaramento)", () => {
    const out = sanitizeIssuerDocForPublic(CPF);
    assert.deepEqual(out, { isCnpj: false, cnpj: null });
    report("6", "recursos", "PASSOU (parcial) - API publica nao expoe CPF de pessoa fisica");
  });
});

// Cifra issuer_doc antigos (texto puro) e preenche issuer_doc_hash.
// Uso (local):    ENCRYPTION_SECRET=... node --import ./tests/security/register-alias.mjs scripts/backfill-issuer-doc.ts > /tmp/backfill.sql
//                 npx wrangler d1 execute <DB> --local --file /tmp/backfill.sql
// Uso (produção): ler as linhas com `wrangler d1 execute <DB> --remote --json`, ajustando ROWS_JSON.
import { execSync } from "node:child_process";
import { blindIndex, encryptField, isEncrypted } from "../src/helpers/fieldEncryption.ts";

const secret = process.env.ENCRYPTION_SECRET;
const db = process.env.D1_NAME ?? "zambo-db-dev";
const target = process.env.D1_TARGET ?? "--local";
if (!secret) throw new Error("Defina ENCRYPTION_SECRET");

const out = execSync(
  `npx wrangler d1 execute ${db} ${target} --json --command "SELECT id, issuer_doc FROM document_attachments WHERE issuer_doc IS NOT NULL"`,
  { encoding: "utf8" },
);
const rows: { id: string; issuer_doc: string }[] = JSON.parse(out)[0].results;
const q = (v: string) => `'${v.replace(/'/g, "''")}'`;
for (const r of rows) {
  if (isEncrypted(r.issuer_doc)) continue;
  const enc = await encryptField(r.issuer_doc, secret);
  const hash = await blindIndex(r.issuer_doc, secret);
  console.log(`UPDATE document_attachments SET issuer_doc = ${q(enc)}, issuer_doc_hash = ${hash ? q(hash) : "NULL"} WHERE id = ${q(r.id)};`);
}

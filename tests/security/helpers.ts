import { hashPassword } from "serverless-crypto-utils";

export const ENV_BASE = {
  SITE_BASE_URL: "http://localhost:3000",
  ENCRYPTION_SECRET: "0123456789abcdef0123456789abcdef",
  SIGNING_SECRET: "fedcba9876543210fedcba9876543210",
};

export const report = (id: string, planilha: string, resultado: string) =>
  console.log(`\n>>> [${planilha} | ID ${id}] ${resultado}`);

export type Call = { sql: string; params: unknown[] };

/** D1 falso em memória: registra SQL/parametros e devolve linhas fornecidas. */
export function fakeDb(opts: { users?: Record<string, unknown>[] } = {}) {
  const calls: Call[] = [];
  const users = opts.users ?? [];
  const db = {
    prepare(sql: string) {
      let params: unknown[] = [];
      const stmt = {
        bind(...p: unknown[]) {
          params = p;
          return stmt;
        },
        async all() {
          calls.push({ sql, params });
          if (/FROM users/i.test(sql) && /WHERE email/i.test(sql)) {
            return { results: users.filter((u) => u.email === params[0]) };
          }
          if (/FROM users/i.test(sql)) return { results: users };
          if (/INSERT INTO users/i.test(sql)) {
            const [id, name, email, password_hash] = params;
            users.push({ id, name, email, password_hash });
            return { results: [{ id, name, email, password_hash }] };
          }
          if (/INSERT INTO document_attachments/i.test(sql)) {
            return {
              results: [
                {
                  id: params[0],
                  document_id: params[1],
                  name: params[2],
                  issuer_doc: params[10],
                  object_key: params[4],
                  content_type: params[6],
                  size: params[7],
                  attachment_type: params[8],
                  issuer_name: params[9],
                },
              ],
            };
          }
          return { results: [] };
        },
      };
      return stmt;
    },
  };
  return { db, calls, users };
}

export const seedUser = async (password = "Zambo@2024") => ({
  id: "U1",
  name: "Usuario Teste",
  email: "teste@zambo.org.br",
  password_hash: await hashPassword(password),
});

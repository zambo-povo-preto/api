// Extrai os hashes de senha do seed para colar no CrackStation (planilha testes-de-seguranca, ID 1)
import { readFileSync } from "node:fs";
const sql = readFileSync(new URL("../../../database/seeds/sandbox/0001_seed_initial_data.sql", import.meta.url), "utf8");
for (const m of sql.matchAll(/'(\d+\.[\w-]+\.[\w-]+)'/g)) console.log(m[1]);

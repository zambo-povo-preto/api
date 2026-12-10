// Resolve o alias "@/" -> src/ e extensões .ts ausentes (para rodar src/ no node:test)
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src");

function tryResolve(base) {
  for (const c of [`${base}.ts`, path.join(base, "index.ts"), base]) {
    if (existsSync(c) && statSync(c).isFile()) return pathToFileURL(c).href;
  }
  return null;
}

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const url = tryResolve(path.join(SRC, specifier.slice(2)));
    if (url) return { url, shortCircuit: true };
  } else if (specifier.startsWith(".") && context.parentURL?.startsWith("file://") && context.parentURL.includes("/src/")) {
    const url = tryResolve(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier));
    if (url) return { url, shortCircuit: true };
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url.endsWith(".json")) {
    return next(url, { ...context, importAttributes: { type: "json" } });
  }
  return next(url, context);
}

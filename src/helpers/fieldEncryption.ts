// Cifragem de campos sensíveis (ex.: CPF/CNPJ) com AES-GCM + índice cego (HMAC) para busca exata.
const PREFIX = "enc:v1:";
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const fromBase64Url = (value: string) => {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
};

const deriveBytes = async (secret: string, purpose: string) =>
  crypto.subtle.digest("SHA-256", encoder.encode(`${purpose}:${secret}`));

const aesKey = async (secret: string) =>
  crypto.subtle.importKey("raw", await deriveBytes(secret, "field-encryption"), "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);

export const isEncrypted = (value: string) => value.startsWith(PREFIX);

export const encryptField = async (plain: string, secret: string): Promise<string> => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(secret), encoder.encode(plain)),
  );
  const payload = new Uint8Array(iv.length + cipher.length);
  payload.set(iv);
  payload.set(cipher, iv.length);
  return PREFIX + toBase64Url(payload);
};

/** Decifra; valores antigos (texto puro, sem prefixo) são devolvidos como estão. */
export const decryptField = async (value: string, secret: string): Promise<string> => {
  if (!isEncrypted(value)) return value;
  const payload = fromBase64Url(value.slice(PREFIX.length));
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: payload.slice(0, 12) },
    await aesKey(secret),
    payload.slice(12),
  );
  return decoder.decode(plain);
};

/** HMAC-SHA256 dos dígitos do documento (CPF/CNPJ), em hex. null se não houver dígitos. */
export const blindIndex = async (doc: string, secret: string): Promise<string | null> => {
  const digits = doc.replace(/\D/g, "");
  if (!digits) return null;
  const key = await crypto.subtle.importKey(
    "raw",
    await deriveBytes(secret, "blind-index"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(digits)));
  return [...sig].map((b) => b.toString(16).padStart(2, "0")).join("");
};

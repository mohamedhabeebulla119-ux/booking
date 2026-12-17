// Edge-runtime compatible JWT verification (middleware cannot use Node's crypto).
// Must stay in sync with signToken() in ./jwt.ts (HS256, base64url).

export interface EdgeJwtPayload {
  userId: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | "STAFF";
  exp?: number;
}

function base64UrlToBytes(input: string): Uint8Array<ArrayBuffer> {
  let b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const bin = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function verifyTokenEdge(token: string | undefined, secret: string): Promise<EdgeJwtPayload | null> {
  if (!secret || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;

  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlToBytes(signature),
      enc.encode(`${header}.${payload}`)
    );
    if (!valid) return null;

    const data = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as EdgeJwtPayload;
    if (typeof data.exp !== "number" || data.exp <= Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

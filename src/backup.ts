const bytes = new TextEncoder();
async function key(password: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey(
    "raw",
    bytes.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function seal(data: unknown, password: string) {
  if (password.length < 10) throw Error("Mật khẩu quá ngắn");
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(password, salt),
    bytes.encode(JSON.stringify(data)),
  );
  return JSON.stringify({
    format: "MD1",
    salt: [...salt],
    iv: [...iv],
    payload: btoa(
      Array.from(new Uint8Array(ciphertext), (v) =>
        String.fromCharCode(v),
      ).join(""),
    ),
  });
}
export async function unseal(text: string, password: string) {
  const item = JSON.parse(text);
  if (Array.isArray(item)) return item;
  if (item.format !== "MD1" || item.iv.length !== 12 || item.salt.length !== 16)
    throw Error();
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(item.iv) },
    await key(password, new Uint8Array(item.salt)),
    Uint8Array.from(atob(item.payload), (c) => c.charCodeAt(0)),
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

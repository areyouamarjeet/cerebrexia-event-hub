// Copies a festival registration into the Firebase project's Firestore (collection "registrations").
// Uses a Google service account stored in the FIREBASE_SERVICE_ACCOUNT secret (the full JSON key).
type ServiceAccount = { client_email: string; private_key: string; project_id: string };

function b64url(data: ArrayBuffer | string) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = ""; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function accessToken(sa: ServiceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${header}.${claim}`));
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${header}.${claim}.${b64url(sig)}` }),
  });
  if (!res.ok) throw new Error(`Google token request failed [${res.status}]: ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

export async function writeRegistrationToFirestore(userId: string, record: Record<string, string | null>) {
  const raw = process.env["FIREBASE_SERVICE_ACCOUNT"];
  if (!raw) return { synced: false as const, error: "Firebase is not configured" };
  const sa = JSON.parse(raw) as ServiceAccount;
  const token = await accessToken(sa);
  const fields: Record<string, { stringValue: string } | { nullValue: null }> = {};
  for (const [k, v] of Object.entries(record)) fields[k] = v == null ? { nullValue: null } : { stringValue: v };
  const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/registrations/${encodeURIComponent(userId)}`;
  const res = await fetch(url, { method: "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ fields }) });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Firestore write failed [${res.status}]: ${body}`);
    return { synced: false as const, error: `Firestore write failed [${res.status}]` };
  }
  return { synced: true as const, error: null };
}

// Cloudflare Pages Function behind every /api/* request: public content, owner login,
// content editing (D1) and photo storage (KV).
type Statement = {
  bind(...values: unknown[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};
type Env = {
  DB: { prepare(sql: string): Statement; batch(s: Statement[]): Promise<unknown> };
  MEDIA: {
    get(key: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
    put(key: string, value: ArrayBuffer): Promise<void>;
    delete(key: string): Promise<void>;
  };
};
type Row = Record<string, unknown>;

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const bad = (message: string) => new HttpError(400, message);

const COOKIE = "pp_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_JSON = 256 * 1024;
const mediaPattern = /^(gallery|site-assets)\/[a-f0-9-]{36}\.webp$/;
const galleryCategories = ["Bridal", "Makeup", "Hair", "Facials", "Salon Interior"];
const columns = {
  services: ["id", "title", "description", "category", "image", "price", "active", "sort_order"],
  gallery: ["id", "title", "category", "image", "active", "sort_order"],
};
type Table = keyof typeof columns;

function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}
const hex = (bytes: Uint8Array) =>
  [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
async function sha256(value: string) {
  return hex(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))),
  );
}
function sameHash(a: string, b: string) {
  let difference = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return difference === 0;
}
function sessionToken(request: Request) {
  return request.headers.get("Cookie")?.match(/(?:^|;\s*)pp_session=([a-f0-9]{64})/)?.[1];
}
function sessionCookie(token: string, maxAge: number) {
  return `${COOKIE}=${token}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
async function currentUser(request: Request, env: Env) {
  const token = sessionToken(request);
  if (!token) return null;
  const row = await env.DB.prepare(
    "SELECT username FROM sessions WHERE token_hash = ? AND expires_at > ?",
  )
    .bind(await sha256(token), Date.now())
    .first<{ username: string }>();
  return row?.username ?? null;
}
async function readJson(request: Request): Promise<Row> {
  const text = await request.text();
  if (text.length > MAX_JSON) throw new HttpError(413, "This content is too large.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw bad("Invalid request.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw bad("Invalid request.");
  return value as Row;
}
function text(value: unknown, max: number, required = false) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim()))
    throw bad("Some fields are missing or too long.");
  return value;
}
function table(value: unknown): Table {
  if (value !== "services" && value !== "gallery") throw new HttpError(404, "Not found.");
  return value;
}

async function login(request: Request, env: Env) {
  const body = await readJson(request);
  const username = text(body.username, 100).trim().toLowerCase(),
    password = text(body.password, 200);
  const admin = await env.DB.prepare(
    "SELECT username, salt, password_hash FROM admins WHERE username = ?",
  )
    .bind(username)
    .first<{ username: string; salt: string; password_hash: string }>();
  // A fast hash is safe only because scripts/create-owner.mjs always generates a
  // long random password. Use a slow password hash before allowing chosen ones.
  const hash = await sha256(`${admin?.salt ?? ""}:${password}`);
  if (!admin || !sameHash(hash, admin.password_hash))
    throw new HttpError(401, "Incorrect username or password.");
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(Date.now()),
    env.DB.prepare("INSERT INTO sessions (token_hash, username, expires_at) VALUES (?, ?, ?)").bind(
      await sha256(token),
      admin.username,
      Date.now() + SESSION_SECONDS * 1000,
    ),
  ]);
  return json({ username: admin.username }, 200, {
    "Set-Cookie": sessionCookie(token, SESSION_SECONDS),
  });
}
async function logout(request: Request, env: Env) {
  const token = sessionToken(request);
  if (token)
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", 0) });
}

async function readContent(env: Env, everything: boolean) {
  const where = everything ? "" : "WHERE active = 1";
  const [documents, services, gallery] = await Promise.all([
    env.DB.prepare("SELECT key, value FROM documents").all<{ key: string; value: string }>(),
    env.DB.prepare(`SELECT * FROM services ${where} ORDER BY sort_order, id`).all<Row>(),
    env.DB.prepare(`SELECT * FROM gallery ${where} ORDER BY sort_order, id`).all<Row>(),
  ]);
  const document = (key: string) => {
    const row = documents.results.find((d) => d.key === key);
    return row ? JSON.parse(row.value) : null;
  };
  const items = (rows: Row[]) => rows.map((r) => ({ ...r, active: r.active === 1 }));
  return json({
    settings: document("settings"),
    reviews: document("reviews"),
    services: items(services.results),
    gallery: items(gallery.results),
  });
}
async function saveDocument(request: Request, env: Env, key: string) {
  const value = await readJson(request);
  if (key === "reviews") {
    const { rating, review_count, testimonials } = value;
    if (
      typeof rating !== "number" || rating < 0 || rating > 5 ||
      !Number.isInteger(review_count) || (review_count as number) < 0 ||
      !Array.isArray(testimonials) || testimonials.length > 5
    )
      throw bad("Check the rating, review count and testimonials.");
  } else if (
    ["business", "media", "hero", "bridal", "about"].some(
      (s) => !value[s] || typeof value[s] !== "object",
    )
  )
    throw bad("Some website sections are missing.");
  await env.DB.prepare(
    "INSERT INTO documents (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
  )
    .bind(key, JSON.stringify(value))
    .run();
  return json({ ok: true });
}
async function saveItem(request: Request, env: Env, name: Table) {
  const body = await readJson(request);
  const item: Row = {
    id: text(body.id, 36, true),
    title: text(body.title, 200, true),
    category: text(body.category, 200, true),
    image: text(body.image, 1000, name === "gallery"),
    active: body.active === true ? 1 : 0,
    sort_order: Number.isInteger(body.sort_order) ? body.sort_order : 0,
  };
  if (name === "gallery" && !galleryCategories.includes(item.category as string))
    throw bad("Choose a gallery category from the list.");
  if (name === "services") {
    item.description = text(body.description, 5000);
    item.price = text(body.price, 100);
  }
  const names = columns[name];
  await env.DB.prepare(
    `INSERT INTO ${name} (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})
     ON CONFLICT (id) DO UPDATE SET ${names.slice(1).map((c) => `${c} = excluded.${c}`).join(", ")}`,
  )
    .bind(...names.map((c) => item[c]))
    .run();
  return json({ ok: true });
}
async function reorder(request: Request, env: Env, name: Table) {
  const { ids } = await readJson(request);
  if (!Array.isArray(ids) || !ids.length || ids.length > 500 || ids.some((i) => typeof i !== "string"))
    throw bad("Invalid order.");
  await env.DB.batch(
    ids.map((id, i) => env.DB.prepare(`UPDATE ${name} SET sort_order = ? WHERE id = ?`).bind(i, id)),
  );
  return json({ ok: true });
}
async function uploadMedia(request: Request, env: Env, bucket: string) {
  if (bucket !== "gallery" && bucket !== "site-assets") throw new HttpError(404, "Not found.");
  if (Number(request.headers.get("Content-Length")) > MAX_IMAGE)
    throw new HttpError(413, "This image is too large.");
  const data = await request.arrayBuffer();
  if (data.byteLength > MAX_IMAGE) throw new HttpError(413, "This image is too large.");
  const head = String.fromCharCode(...new Uint8Array(data.slice(0, 12)));
  if (!head.startsWith("RIFF") || head.slice(8) !== "WEBP") throw bad("Upload a WebP image.");
  const key = `${bucket}/${crypto.randomUUID()}.webp`;
  await env.MEDIA.put(key, data);
  return json({ path: `storage:${key}` });
}
async function serveMedia(env: Env, key: string) {
  // Names are random UUIDs, so unpublished photos cannot be guessed or listed.
  const data = mediaPattern.test(key) ? await env.MEDIA.get(key, "arrayBuffer") : null;
  if (!data) throw new HttpError(404, "Image not found.");
  return new Response(data, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function route(request: Request, env: Env, path: string[]) {
  const { method } = request;
  const [area, action, ...rest] = path;
  const is = (m: string, a: string) => method === m && area === a && path.length === 1;
  if (is("GET", "content")) return readContent(env, false);
  if (method === "GET" && area === "media") return serveMedia(env, path.slice(1).join("/"));
  if (is("GET", "session")) return json({ username: await currentUser(request, env) });
  // SameSite=Strict already blocks cross-site cookies; this also rejects other origins outright.
  if (method !== "GET" && request.headers.get("Origin") !== new URL(request.url).origin)
    throw new HttpError(403, "Request blocked.");
  if (is("POST", "login")) return login(request, env);
  if (is("POST", "logout")) return logout(request, env);
  if (area !== "admin") throw new HttpError(404, "Not found.");

  if (!(await currentUser(request, env)))
    throw new HttpError(401, "Your session expired. Sign in again.");
  const target = `${method} ${action}`;
  if (target === "GET content") return readContent(env, true);
  if (target === "PUT settings" || target === "PUT reviews") return saveDocument(request, env, action);
  if (target === "PUT items") return saveItem(request, env, table(rest[0]));
  if (target === "POST reorder") return reorder(request, env, table(rest[0]));
  if (target === "POST media") return uploadMedia(request, env, rest[0]);
  if (target === "DELETE items") {
    await env.DB.prepare(`DELETE FROM ${table(rest[0])} WHERE id = ?`).bind(rest[1] ?? "").run();
    return json({ ok: true });
  }
  if (target === "DELETE media") {
    const key = rest.join("/");
    if (!mediaPattern.test(key)) throw new HttpError(404, "Image not found.");
    await env.MEDIA.delete(key);
    return json({ ok: true });
  }
  throw new HttpError(404, "Not found.");
}
export async function onRequest(context: {
  request: Request;
  env: Env;
  params: { path?: string[] };
}) {
  try {
    return await route(context.request, context.env, context.params.path ?? []);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}

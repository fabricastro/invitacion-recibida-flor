import { SESSION_COOKIE, createSession, passwordMatches, readCookie, sha256Hex, verifySession } from "./auth";
import { validateEntry, validateRsvp } from "./domain";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_PASSWORD: string;
  SESSION_SECRET: string;
}

const RATE_WINDOW_SECONDS = 10 * 60;
// Mobile carriers share public IPs (CGNAT), so the posting limit stays generous.
const RATE_LIMITS = { post: 30, login: 8 } as const;
const MAX_BODY_BYTES = 4_000;
const PUBLIC_LIST_LIMIT = 300;

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "Cache-Control": "no-store",
};

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS, ...headers },
  });
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const length = Number(request.headers.get("Content-Length") ?? "0");
  if (length > MAX_BODY_BYTES) return null;
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return null;
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Returns true when the caller is over the limit. Counts every attempt. */
async function overRateLimit(request: Request, env: Env, bucket: keyof typeof RATE_LIMITS): Promise<boolean> {
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  const ipHash = await sha256Hex(`${env.SESSION_SECRET}:${bucket}:${ip}`);
  const now = Math.floor(Date.now() / 1000);
  const windowStart = now - (now % RATE_WINDOW_SECONDS);
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (ip_hash, window_start, count) VALUES (?1, ?2, 1)
     ON CONFLICT (ip_hash, window_start) DO UPDATE SET count = count + 1
     RETURNING count`,
  )
    .bind(ipHash, windowStart)
    .first<{ count: number }>();
  if (Math.random() < 0.05) {
    await env.DB.prepare("DELETE FROM rate_limits WHERE window_start < ?1").bind(windowStart - RATE_WINDOW_SECONDS).run();
  }
  return (row?.count ?? 0) > RATE_LIMITS[bucket];
}

const SELECT_MESSAGES = "SELECT id, name, message, created_at AS createdAt FROM messages";

async function handleList(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(`${SELECT_MESSAGES} ORDER BY id DESC LIMIT ?1`).bind(PUBLIC_LIST_LIMIT).all();
  return json({ messages: results }, 200, { "Cache-Control": "public, max-age=10" });
}

async function handlePost(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: "invalid_request", message: "No pudimos leer tu mensaje. Probá de nuevo." }, 400);

  // Honeypot: real people never fill the hidden "website" field. Pretend success, store nothing.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return json({ ok: true, message: null }, 201);
  }

  if (await overRateLimit(request, env, "post")) {
    return json({ error: "rate_limited", message: "Llegaron muchos mensajes desde tu conexión. Esperá unos minutos." }, 429);
  }

  const result = validateEntry(body);
  if (!result.ok) return json({ error: "validation", errors: result.errors }, 422);

  const row = await env.DB.prepare(
    "INSERT INTO messages (name, message) VALUES (?1, ?2) RETURNING id, name, message, created_at AS createdAt",
  )
    .bind(result.value.name, result.value.message)
    .first();
  return json({ ok: true, message: row }, 201);
}

async function handleRsvp(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: "invalid_request", message: "No pudimos leer tu respuesta. Probá de nuevo." }, 400);
  if (typeof body.website === "string" && body.website.trim() !== "") return json({ ok: true }, 201);

  if (await overRateLimit(request, env, "post")) {
    return json({ error: "rate_limited", message: "Llegaron muchas respuestas desde tu conexión. Esperá unos minutos." }, 429);
  }

  const result = validateRsvp(body);
  if (!result.ok) return json({ error: "validation", errors: result.errors }, 422);

  const { name, nameKey, choice, guests } = result.value;
  // One answer per guest: answering again replaces the earlier choice.
  await env.DB.prepare(
    `INSERT INTO rsvps (name, name_key, choice, guests) VALUES (?1, ?2, ?3, ?4)
     ON CONFLICT (name_key) DO UPDATE SET name = excluded.name, choice = excluded.choice, guests = excluded.guests,
       updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')`,
  )
    .bind(name, nameKey, choice, guests)
    .run();
  return json({ ok: true }, 201);
}

function sessionCookie(value: string, maxAge: number, secure: boolean): string {
  return `${SESSION_COOKIE}=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

async function handleLogin(request: Request, env: Env): Promise<Response> {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ error: "not_configured", message: "Falta configurar ADMIN_PASSWORD y SESSION_SECRET." }, 500);
  }
  if (await overRateLimit(request, env, "login")) {
    return json({ error: "rate_limited", message: "Demasiados intentos. Esperá unos minutos." }, 429);
  }
  const body = await readJson(request);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!(await passwordMatches(password, env.ADMIN_PASSWORD, env.SESSION_SECRET))) {
    return json({ error: "unauthorized", message: "Contraseña incorrecta." }, 401);
  }
  const session = await createSession(env.SESSION_SECRET);
  const secure = new URL(request.url).protocol === "https:";
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(session.value, session.maxAge, secure) });
}

async function handleAdmin(request: Request, env: Env, path: string): Promise<Response> {
  if (path === "/api/admin/login" && request.method === "POST") return handleLogin(request, env);

  if (!env.SESSION_SECRET || !(await verifySession(readCookie(request, SESSION_COOKIE), env.SESSION_SECRET))) {
    return json({ error: "unauthorized", message: "Iniciá sesión." }, 401);
  }

  if (path === "/api/admin/logout" && request.method === "POST") {
    const secure = new URL(request.url).protocol === "https:";
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", 0, secure) });
  }

  if (path === "/api/admin/messages" && request.method === "GET") {
    const { results } = await env.DB.prepare(`${SELECT_MESSAGES} ORDER BY id DESC`).all();
    return json({ messages: results });
  }

  if (path === "/api/admin/rsvps" && request.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT id, name, choice, guests, created_at AS createdAt, updated_at AS updatedAt FROM rsvps ORDER BY updated_at DESC, id DESC",
    ).all();
    return json({ rsvps: results });
  }

  const rsvpDelete = path.match(/^\/api\/admin\/rsvps\/(\d+)$/);
  if (rsvpDelete && request.method === "DELETE") {
    const result = await env.DB.prepare("DELETE FROM rsvps WHERE id = ?1").bind(Number(rsvpDelete[1])).run();
    return json({ ok: true, deleted: result.meta.changes ?? 0 });
  }

  const deleteMatch = path.match(/^\/api\/admin\/messages\/(\d+)$/);
  if (deleteMatch && request.method === "DELETE") {
    const result = await env.DB.prepare("DELETE FROM messages WHERE id = ?1").bind(Number(deleteMatch[1])).run();
    return json({ ok: true, deleted: result.meta.changes ?? 0 });
  }

  return json({ error: "not_found" }, 404);
}

/** Rejects cross-site state-changing requests (CSRF defense in depth on top of SameSite). */
function sameOrigin(request: Request): boolean {
  if (request.method === "GET" || request.method === "HEAD") return true;
  const origin = request.headers.get("Origin");
  return origin === null || origin === new URL(request.url).origin;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);

    try {
      if (path === "/api/messages" && request.method === "GET") return await handleList(env);
      if (path === "/api/messages" && request.method === "POST") return await handlePost(request, env);
      if (path === "/api/rsvps" && request.method === "POST") return await handleRsvp(request, env);
      if (path.startsWith("/api/admin/")) return await handleAdmin(request, env, path);
      return json({ error: "not_found" }, 404);
    } catch (error) {
      console.error("request failed", path, error);
      return json({ error: "server_error", message: "Algo falló de nuestro lado. Probá de nuevo en un rato." }, 500);
    }
  },
} satisfies ExportedHandler<Env>;

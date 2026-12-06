const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

function response(data, status, origin) {
  const headers = new Headers(JSON_HEADERS);
  if (origin) {
    headers.set("access-control-allow-origin", origin);
    headers.set("vary", "Origin");
    headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
    headers.set("access-control-allow-headers", "Content-Type");
    headers.set("access-control-max-age", "600");
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = env.ALLOWED_ORIGIN;
  return origin && allowed && origin === allowed ? origin : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = allowedOrigin(request, env);

    if (request.method === "OPTIONS") {
      if (!origin) return response({ error: "origin_not_allowed" }, 403);
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": origin,
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "600",
          "vary": "Origin"
        }
      });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return response({ ok: true, service: "ai-council-backend", providers: "not_configured" }, 200, origin);
    }

    if (!origin) return response({ error: "origin_not_allowed" }, 403, null);

    if (url.pathname === "/api/council" && request.method === "POST") {
      const contentType = request.headers.get("Content-Type") || "";
      if (!contentType.toLowerCase().includes("application/json")) {
        return response({ error: "content_type_must_be_json" }, 415, origin);
      }

      const declaredLength = Number(request.headers.get("Content-Length") || 0);
      if (declaredLength > 16_384) {
        return response({ error: "request_too_large" }, 413, origin);
      }

      let body;
      try {
        const raw = await request.text();
        if (new TextEncoder().encode(raw).byteLength > 16_384) {
          return response({ error: "request_too_large" }, 413, origin);
        }
        body = JSON.parse(raw);
      } catch {
        return response({ error: "invalid_json" }, 400, origin);
      }

      if (!body || typeof body.question !== "string" || !body.question.trim()) {
        return response({ error: "question_required" }, 400, origin);
      }
      if (body.question.length > 4_000) {
        return response({ error: "question_too_long" }, 413, origin);
      }

      // Provider calls are intentionally disabled until an eligible, approved
      // provider path is configured. Never expose provider secrets to the client.
      return response({
        error: "providers_not_configured",
        message: "The secure backend is installed, but no AI provider is connected yet."
      }, 503, origin);
    }

    return response({ error: "not_found" }, 404, origin);
  }
};

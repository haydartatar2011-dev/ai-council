const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

function json(data, status, origin) {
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

function isAllowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  return Boolean(origin && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN);
}

const DISABLED_PROVIDERS = { chatgpt: false, gemini: false, claude: false };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const allowed = isAllowedOrigin(request, env);

    if (request.method === "OPTIONS") {
      if (!allowed) return json({ error: "origin_not_allowed" }, 403);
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
      return json({
        ok: true,
        service: "ai-council-backend",
        mode: "manual_no_api",
        apiCallsEnabled: false,
        providers: DISABLED_PROVIDERS,
        connectedCount: 0
      }, 200, allowed ? origin : null);
    }

    if (url.pathname === "/api/council" && request.method === "POST") {
      if (!allowed) return json({ error: "origin_not_allowed" }, 403);
      if (!(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json")) {
        return json({ error: "content_type_must_be_json" }, 415, origin);
      }

      const declaredLength = Number(request.headers.get("Content-Length") || 0);
      if (declaredLength > 16384) return json({ error: "request_too_large" }, 413, origin);

      let body;
      try {
        const raw = await request.text();
        if (new TextEncoder().encode(raw).byteLength > 16384) {
          return json({ error: "request_too_large" }, 413, origin);
        }
        body = JSON.parse(raw);
      } catch {
        return json({ error: "invalid_json" }, 400, origin);
      }

      if (!body || typeof body.question !== "string" || !body.question.trim()) {
        return json({ error: "question_required" }, 400, origin);
      }
      if (body.question.length > 4000) {
        return json({ error: "question_too_long" }, 413, origin);
      }

      // Intentionally disabled: this free workspace must never trigger paid provider API usage.
      // Provider credentials, even if present in the environment, are never read or used.
      return json({
        error: "api_calls_disabled",
        apiCallsEnabled: false,
        message: "Automated provider API calls are disabled in this no-cost workspace. Use the manual three-assistant workflow on the website."
      }, 503, origin);
    }

    return json({ error: "not_found" }, 404, allowed ? origin : null);
  }
};

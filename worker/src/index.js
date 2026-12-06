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
  return origin && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN ? origin : null;
}

function providerStatus(env) {
  return {
    chatgpt: Boolean(env.OPENAI_API_KEY),
    gemini: Boolean(env.GEMINI_API_KEY),
    claude: Boolean(env.ANTHROPIC_API_KEY)
  };
}

async function postJson(url, headers, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = typeof data.error?.message === "string" ? data.error.message : "Provider request failed.";
      throw new Error(message.slice(0, 240));
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function askOpenAI(question, env) {
  const data = await postJson("https://api.openai.com/v1/responses", {
    authorization: `Bearer ${env.OPENAI_API_KEY}`
  }, {
    model: env.OPENAI_MODEL || "gpt-6.2-astra",
    instructions: "You are the ChatGPT member of an AI Council. Answer independently and clearly. State uncertainty and do not claim to have consulted the other members.",
    input: question,
    max_output_tokens: 1200
  });
  const answer = data.output_text || (data.output || []).flatMap(item => item.content || []).filter(part => part.type === "output_text").map(part => part.text).join("\n");
  if (!answer) throw new Error("ChatGPT returned no text.");
  return answer;
}

async function askGemini(question, env) {
  const data = await postJson("https://generativelanguage.googleapis.com/v1beta/interactions", {
    "x-goog-api-key": env.GEMINI_API_KEY
  }, {
    model: env.GEMINI_MODEL || "gemini-4-hydrogen",
    input: "You are the Gemini member of an AI Council. Answer independently and clearly. State uncertainty and do not claim to have consulted the other members.\n\n" + question
  });
  const answer = data.output_text || (data.outputs || []).map(item => item.text || "").filter(Boolean).join("\n");
  if (!answer) throw new Error("Gemini returned no text.");
  return answer;
}

async function askClaude(question, env) {
  const data = await postJson("https://api.anthropic.com/v1/messages", {
    "x-api-key": env.ANTHROPIC_API_KEY,
    "anthropic-version": "2023-06-01"
  }, {
    model: env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
    max_tokens: 1200,
    system: "You are Claude, the critical-analysis member of an AI Council. Answer independently and clearly. State uncertainty and do not claim to have consulted the other members.",
    messages: [{ role: "user", content: question }]
  });
  const answer = (data.content || []).filter(part => part.type === "text").map(part => part.text).join("\n");
  if (!answer) throw new Error("Claude returned no text.");
  return answer;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = allowedOrigin(request, env);

    if (request.method === "OPTIONS") {
      if (!origin) return response({ error: "origin_not_allowed" }, 403);
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": origin,
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers": "Content-Type",
        "access-control-max-age": "600",
        "vary": "Origin"
      }});
    }

    if (url.pathname === "/health" && request.method === "GET") {
      const providers = providerStatus(env);
      return response({ ok: true, service: "ai-council-backend", providers,
        connectedCount: Object.values(providers).filter(Boolean).length }, 200, origin);
    }

    if (!origin) return response({ error: "origin_not_allowed" }, 403, null);

    if (url.pathname === "/api/council" && request.method === "POST") {
      if (!(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json")) {
        return response({ error: "content_type_must_be_json" }, 415, origin);
      }
      const declaredLength = Number(request.headers.get("Content-Length") || 0);
      if (declaredLength > 16_384) return response({ error: "request_too_large" }, 413, origin);

      let body;
      try {
        const raw = await request.text();
        if (new TextEncoder().encode(raw).byteLength > 16_384) return response({ error: "request_too_large" }, 413, origin);
        body = JSON.parse(raw);
      } catch {
        return response({ error: "invalid_json" }, 400, origin);
      }

      if (!body || typeof body.question !== "string" || !body.question.trim()) {
        return response({ error: "question_required" }, 400, origin);
      }
      if (body.question.length > 4_000) return response({ error: "question_too_long" }, 413, origin);

      const providers = providerStatus(env);
      if (!Object.values(providers).some(Boolean)) {
        return response({ error: "providers_not_configured", providers, message: "No AI provider keys are configured on the secure backend yet." }, 503, origin);
      }

      const jobs = [
        ["chatgpt", env.OPENAI_API_KEY ? () => askOpenAI(body.question.trim(), env) : null],
        ["gemini", env.GEMINI_API_KEY ? () => askGemini(body.question.trim(), env) : null],
        ["claude", env.ANTHROPIC_API_KEY ? () => askClaude(body.question.trim(), env) : null]
      ];
      const settled = await Promise.all(jobs.map(async ([name, run]) => {
        if (!run) return [name, { status: "not_configured" }];
        try { return [name, { status: "ok", answer: await run() }]; }
        catch (error) { return [name, { status: "error", message: error.name === "AbortError" ? "Request timed out. Try again." : error.message }]; }
      }));
      const results = Object.fromEntries(settled);
      const successCount = Object.values(results).filter(item => item.status === "ok").length;
      return response({ ok: successCount > 0, results, successCount }, successCount ? 200 : 502, origin);
    }

    return response({ error: "not_found" }, 404, origin);
  }
};

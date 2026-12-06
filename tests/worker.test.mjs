import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/src/index.js";

const env = { ALLOWED_ORIGIN: "https://example.github.io" };
const origin = "https://example.github.io";

test("health explicitly reports manual mode with every provider disabled", async () => {
  const res = await worker.fetch(new Request("https://worker.example/health"), env);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.mode, "manual_no_api");
  assert.equal(data.apiCallsEnabled, false);
  assert.deepEqual(data.providers, { chatgpt: false, gemini: false, claude: false });
  assert.equal(data.connectedCount, 0);
});

test("rejects an unapproved browser origin", async () => {
  const req = new Request("https://worker.example/api/council", {
    method: "POST",
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    body: JSON.stringify({ question: "Hello" })
  });
  const res = await worker.fetch(req, env);
  assert.equal(res.status, 403);
});

test("rejects malformed JSON", async () => {
  const req = new Request("https://worker.example/api/council", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: "{"
  });
  const res = await worker.fetch(req, env);
  assert.equal(res.status, 400);
});

test("blocks provider API usage even when provider secrets are present", async () => {
  const req = new Request("https://worker.example/api/council", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ question: "Hello" })
  });
  const envWithSecrets = {
    ...env,
    OPENAI_API_KEY: "test-key-not-used",
    GEMINI_API_KEY: "test-key-not-used",
    ANTHROPIC_API_KEY: "test-key-not-used"
  };
  const res = await worker.fetch(req, envWithSecrets);
  assert.equal(res.status, 503);
  const data = await res.json();
  assert.equal(data.error, "api_calls_disabled");
  assert.equal(data.apiCallsEnabled, false);
});

test("rejects empty and overlong questions", async () => {
  const empty = await worker.fetch(new Request("https://worker.example/api/council", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ question: "  " })
  }), env);
  assert.equal(empty.status, 400);

  const long = await worker.fetch(new Request("https://worker.example/api/council", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ question: "x".repeat(4001) })
  }), env);
  assert.equal(long.status, 413);
});

test("rejects non-JSON requests", async () => {
  const req = new Request("https://worker.example/api/council", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "text/plain" },
    body: "hello"
  });
  const res = await worker.fetch(req, env);
  assert.equal(res.status, 415);
});

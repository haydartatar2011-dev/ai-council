import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/src/index.js";

const env = { ALLOWED_ORIGIN: "https://example.github.io" };
const origin = "https://example.github.io";

test("health endpoint reports providers are not configured", async () => {
  const res = await worker.fetch(new Request("https://worker.example/health"), env);
  assert.equal(res.status, 200);
  const data = await res.json();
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

test("validates question and keeps providers disabled", async () => {
  const req = new Request("https://worker.example/api/council", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ question: "Hello" })
  });
  const res = await worker.fetch(req, env);
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, "providers_not_configured");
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

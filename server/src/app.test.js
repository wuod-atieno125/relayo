import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import app from "./app.js";

test("Auth endpoints return 400 for malformed and non-object JSON", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const { port } = server.address();
  const endpoint = `http://127.0.0.1:${port}/api/v1/auth/register`;

  const malformedResponse = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid json",
  });

  assert.equal(malformedResponse.status, 400);
  assert.deepEqual(await malformedResponse.json(), {
    success: false,
    code: "MALFORMED_JSON",
    message: "Malformed JSON request body.",
  });

  const nonObjectResponse = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(["not", "an", "object"]),
  });

  assert.equal(nonObjectResponse.status, 400);
  assert.deepEqual(await nonObjectResponse.json(), {
    success: false,
    code: "VALIDATION_ERROR",
    message: "Validation failed.",
    errors: {
      body: "A JSON object is required.",
    },
  });
});

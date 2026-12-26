import { test } from "node:test";
import assert from "node:assert/strict";
import { Client, useServer } from "./helpers";

useServer();

test("public pages load", async () => {
  const client = new Client();
  assert.equal((await client.get("/")).status, 200);
  for(const path of ["/about-us", "/contact-us"]){
    const res = await client.get(path);
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get("content-type") ?? "", /html/);
  }
});

test("unknown routes return a json 404", async () => {
  const res = await new Client().get("/nope");
  assert.equal(res.status, 404);
  assert.ok(res.json.message);
});

test("google login reports when it is not configured", async () => {
  assert.equal((await new Client().get("/auth/google")).status, 503);
});

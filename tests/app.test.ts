import { test } from "node:test";
import assert from "node:assert/strict";
import { Client, useServer } from "./helpers";

useServer();

test("public pages load", async () => {
  const client = new Client();
  for(const path of ["/", "/login", "/sign-up", "/my-todos", "/account", "/about-us", "/contact-us"]){
    const res = await client.get(path);
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get("content-type") ?? "", /html/);
  }
});

test("every asset used by the pages exists", async () => {
  const client = new Client();
  for(const path of ["/", "/login", "/sign-up", "/my-todos", "/account"]){
    const { text } = await client.get(path);
    const assets = [...text.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)].map((match) => match[1]!);
    assert.ok(assets.length > 0, path);
    for(const asset of assets){
      assert.equal((await client.get(asset)).status, 200, asset);
    }
  }
});

test("unknown routes return a json 404", async () => {
  const res = await new Client().get("/nope");
  assert.equal(res.status, 404);
  assert.ok(res.json.message);
});

test("google login reports when it is not configured", async () => {
  const client = new Client();
  assert.equal((await client.get("/auth/google")).status, 503);
  assert.equal((await client.get("/auth/google/status")).json.enabled, false);
});

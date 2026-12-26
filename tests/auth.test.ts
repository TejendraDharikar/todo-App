import { test } from "node:test";
import assert from "node:assert/strict";
import { Client, loggedInUser, newUserDetails, useServer } from "./helpers";

useServer();

test("protected routes reject visitors who are not logged in", async () => {
  const visitor = new Client();
  for(const path of ["/todos", "/categories", "/users", "/users/@me", "/users/1", "/users/refresh-token"]){
    assert.equal((await visitor.get(path)).status, 401, path);
  }
  assert.equal((await visitor.post("/todos", { title: "x" })).status, 401);
});

test("sign up never returns the password", async () => {
  const res = await new Client().post("/users/sign-up", newUserDetails());
  assert.equal(res.status, 200);
  assert.equal("password" in res.json.data, false);
});

test("sign up rejects invalid, malformed and duplicate data", async () => {
  const client = new Client();
  const details = newUserDetails();
  assert.equal((await client.post("/users/sign-up", { name: "a" })).status, 400);
  assert.equal((await client.post("/users/sign-up", "{broken")).status, 400);
  assert.equal((await client.post("/users/sign-up", details)).status, 200);
  assert.equal((await client.post("/users/sign-up", details)).status, 409);
});

test("login sets http-only cookies that work on protected routes", async () => {
  const details = newUserDetails();
  const client = new Client();
  await client.post("/users/sign-up", details);
  const login = await client.post("/users/login", { name: details.name, password: details.password });

  assert.equal(login.status, 200);
  assert.equal("password" in login.json.data, false);
  for(const name of ["accessToken", "refreshToken"]){
    const cookie = login.headers.getSetCookie().find((value) => value.startsWith(`${name}=`));
    assert.match(cookie ?? "", /HttpOnly/i);
  }

  const me = await client.get("/users/@me");
  assert.equal(me.status, 200);
  assert.equal(me.json.data.user.name, details.name);
  assert.equal("password" in me.json.data.user, false);
});

test("login rejects a wrong password and an unknown user", async () => {
  const { details } = await loggedInUser();
  const client = new Client();
  assert.equal((await client.post("/users/login", { name: details.name, password: "wrong-password" })).status, 401);
  assert.equal((await client.post("/users/login", { name: newUserDetails().name, password: "whatever" })).status, 401);
  assert.equal(client.cookies.size, 0);
});

test("the access token also works as a header, the refresh token does not", async () => {
  const { client } = await loggedInUser();
  const other = new Client();
  assert.equal((await other.get("/users/@me", { token: client.cookies.get("accessToken")! })).status, 200);
  assert.equal((await other.get("/users/@me", { token: client.cookies.get("refreshToken")! })).status, 401);
});

test("refreshing replaces the refresh token", async () => {
  const { client } = await loggedInUser();
  const oldToken = client.cookies.get("refreshToken")!;

  assert.equal((await client.get("/users/refresh-token")).status, 200);
  assert.notEqual(client.cookies.get("refreshToken"), oldToken);
  assert.equal((await client.get("/users/@me")).status, 200);
  assert.equal((await new Client().get("/users/refresh-token", { refreshToken: oldToken })).status, 401);
});

test("logout clears the cookies and revokes the tokens", async () => {
  const { client } = await loggedInUser();
  const accessToken = client.cookies.get("accessToken")!;
  const refreshToken = client.cookies.get("refreshToken")!;

  assert.equal((await client.post("/users/logout")).status, 200);
  assert.equal(client.cookies.size, 0);
  assert.equal((await new Client().get("/users/@me", { token: accessToken })).status, 401);
  assert.equal((await new Client().get("/users/refresh-token", { refreshToken })).status, 401);
});

test("logout works after the access token is gone", async () => {
  const { client } = await loggedInUser();
  const refreshToken = client.cookies.get("refreshToken")!;
  client.cookies.delete("accessToken");

  assert.equal((await client.post("/users/logout")).status, 200);
  assert.equal((await new Client().get("/users/refresh-token", { refreshToken })).status, 401);
});

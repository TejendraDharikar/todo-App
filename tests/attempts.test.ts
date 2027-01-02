import "./proxyEnv";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Client, loggedInUser, useServer } from "./helpers";

useServer();

function login(address:string, name:string, password:string){
  return new Client().request("POST", "/users/login", { name, password }, { "x-forwarded-for": address });
}

test("an address is blocked after 20 failed logins, even with the right password", async () => {
  const { details } = await loggedInUser();
  for(let i = 1; i <= 20; i++){
    // changing the name or its case must not give more attempts
    const name = i % 2 ? details.name : `${details.name.toUpperCase()}-${i}`;
    assert.equal((await login("192.0.2.1", name, "wrong-password")).status, 401, `attempt ${i}`);
  }

  const blocked = await login("192.0.2.1", details.name, details.password);
  assert.equal(blocked.status, 429);
  assert.match(blocked.json.message, /too many/);
  assert.ok(Number(blocked.headers.get("retry-after")) > 0);

  // the user can still log in from somewhere else
  assert.equal((await login("192.0.2.2", details.name, details.password)).status, 200);
  // the blocked address cannot pretend to be another one
  assert.equal((await login("192.0.2.3, 192.0.2.1", details.name, details.password)).status, 429);
});

test("attempts sent at the same time cannot get past the limit", async () => {
  const { details } = await loggedInUser();
  const results = await Promise.all(
    Array.from({ length: 30 }, () => login("192.0.2.10", details.name, "wrong-password"))
  );
  assert.equal(results.filter((res) => res.status === 401).length, 20);
  assert.equal(results.filter((res) => res.status === 429).length, 10);
});

test("successful logins are not counted", async () => {
  const { details } = await loggedInUser();
  for(let i = 1; i <= 25; i++){
    assert.equal((await login("192.0.2.20", details.name, details.password)).status, 200, `login ${i}`);
  }
});

test("guessing the current password is limited for each account", async () => {
  const first = await loggedInUser();
  const second = await loggedInUser();
  const changePassword = (user:typeof first, currentPassword:string) =>
    user.client.put(`/users/${user.id}`, { password: "second-password", currentPassword });

  for(let i = 1; i <= 10; i++){
    assert.equal((await changePassword(first, "wrong")).status, 403, `attempt ${i}`);
  }
  assert.equal((await changePassword(first, first.details.password)).status, 429);

  // other changes and other users are not affected
  assert.equal((await first.client.put(`/users/${first.id}`, { name: first.details.name })).status, 200);
  assert.equal((await changePassword(second, second.details.password)).status, 200);
});

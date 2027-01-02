import { test } from "node:test";
import assert from "node:assert/strict";
import { Client, loggedInUser, newUserDetails, prisma, useServer } from "./helpers";

useServer();

test("only a super admin can list users, without passwords", async () => {
  const { client, id } = await loggedInUser();
  assert.equal((await client.get("/users")).status, 403);

  await prisma.users.update({ where: { id }, data: { role: "super_admin" } });
  const res = await client.get("/users");
  assert.equal(res.status, 200);
  assert.ok(res.json.data.some((user:any) => user.id === id));
  assert.ok(res.json.data.every((user:any) => !("password" in user)));
});

test("users cannot view, change or delete each other", async () => {
  const first = await loggedInUser();
  const second = await loggedInUser();
  const path = `/users/${first.id}`;

  assert.equal((await second.client.get(path)).status, 401);
  assert.equal((await second.client.put(path, { name: "hacked" })).status, 401);
  assert.equal((await second.client.delete(path)).status, 401);
  assert.equal((await first.client.get(path)).json.data.name, first.details.name);
});

test("a changed password is stored hashed and works for login", async () => {
  const { client, details, id } = await loggedInUser();
  const res = await client.put(`/users/${id}`, { password: "second-password" });
  assert.equal(res.status, 200);
  assert.equal("password" in res.json.data, false);

  const stored = await prisma.users.findUniqueOrThrow({ where: { id }, omit: { password: false } });
  assert.match(stored.password ?? "", /^\$2/);

  const login = (password:string) => new Client().post("/users/login", { name: details.name, password });
  assert.equal((await login("second-password")).status, 200);
  assert.equal((await login(details.password)).status, 401);
});

test("email can be changed, but not to one already in use", async () => {
  const first = await loggedInUser();
  const second = await loggedInUser();
  const email = newUserDetails().email;

  const changed = await first.client.put(`/users/${first.id}`, { email });
  assert.equal(changed.status, 200);
  assert.equal(changed.json.data.email, email);
  assert.equal((await second.client.put(`/users/${second.id}`, { email })).status, 409);
});

test("deleting a user also removes their sessions, todos and categories", async () => {
  const { client, id } = await loggedInUser();
  await client.post("/todos", { title: "left behind?" });
  await client.post("/categories", { title: "left behind?" });

  assert.equal((await client.delete(`/users/${id}`)).status, 200);
  assert.equal(await prisma.userSession.count({ where: { user_id: id } }), 0);
  assert.equal(await prisma.tasks.count({ where: { user_id: id } }), 0);
  assert.equal(await prisma.categories.count({ where: { user_id: id } }), 0);
  assert.equal((await client.get("/users/@me")).status, 401);
});

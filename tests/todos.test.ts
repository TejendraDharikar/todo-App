import { test } from "node:test";
import assert from "node:assert/strict";
import { loggedInUser, useServer } from "./helpers";

useServer();

test("a new todo belongs to the logged in user and starts as pending", async () => {
  const { client, id } = await loggedInUser();
  const res = await client.post("/todos", { title: "buy milk", user_id: 1, userId: 1 });
  assert.equal(res.status, 200);
  assert.equal(res.json.data.user_id, id);
  assert.equal(res.json.data.status, "pending");
  assert.equal(res.json.data.completed_at, null);
});

test("invalid input is rejected", async () => {
  const { client } = await loggedInUser();
  assert.equal((await client.post("/todos", {})).status, 400);
  assert.equal((await client.post("/todos", { title: "x", status: "nope" })).status, 400);
  assert.equal((await client.get("/todos/abc")).status, 400);
  assert.equal((await client.get("/todos?page=0")).status, 400);
  assert.equal((await client.get("/todos?status=nope")).status, 400);
});

test("completed_at follows the status", async () => {
  const { client } = await loggedInUser();
  const { id } = (await client.post("/todos", { title: "task", description: "keep me" })).json.data;

  const completed = (await client.patch(`/todos/${id}`, { status: "completed" })).json.data;
  assert.ok(completed.completed_at);
  assert.equal(completed.title, "task");
  assert.equal(completed.description, "keep me");

  const reopened = (await client.patch(`/todos/${id}`, { status: "in_progress" })).json.data;
  assert.equal(reopened.completed_at, null);
});

test("the list is paged and can be filtered", async () => {
  const { client } = await loggedInUser();
  for(let i = 1; i <= 11; i++){
    await client.post("/todos", { title: `item ${i}` });
  }
  await client.post("/todos", { title: "special", status: "completed" });

  const first = (await client.get("/todos")).json;
  const second = (await client.get("/todos?page=2")).json;
  assert.equal(first.data.length, 10);
  assert.equal(second.data.length, 2);
  assert.equal(second.pagination.total, 12);
  // newest first
  assert.equal(first.data[0].title, "special");
  assert.equal(second.data[1].title, "item 1");

  const filtered = (await client.get("/todos?status=completed&completed_at=2025-01-01&title=spec")).json;
  assert.deepEqual(filtered.data.map((todo:any) => todo.title), ["special"]);
});

test("users cannot reach each other's todos", async () => {
  const owner = await loggedInUser();
  const other = await loggedInUser();
  const { id } = (await owner.client.post("/todos", { title: "private" })).json.data;

  assert.equal((await other.client.get("/todos")).json.data.length, 0);
  assert.equal((await other.client.get(`/todos/${id}`)).status, 404);
  assert.equal((await other.client.patch(`/todos/${id}`, { title: "hacked" })).status, 404);
  assert.equal((await other.client.delete(`/todos/${id}`)).status, 404);
  assert.equal((await owner.client.get(`/todos/${id}`)).json.data.title, "private");
});

test("a deleted todo is gone", async () => {
  const { client } = await loggedInUser();
  const { id } = (await client.post("/todos", { title: "temporary" })).json.data;
  assert.equal((await client.delete(`/todos/${id}`)).json.data.id, id);
  assert.equal((await client.get(`/todos/${id}`)).status, 404);
});

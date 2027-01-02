import { test } from "node:test";
import assert from "node:assert/strict";
import { loggedInUser, useServer } from "./helpers";

useServer();

test("categories can be created, listed, changed and deleted", async () => {
  const { client } = await loggedInUser();
  const created = await client.post("/categories", { title: "work", description: "office" });
  assert.equal(created.status, 200);
  assert.equal(created.json.data.title, "work");
  const path = `/categories/${created.json.data.id}`;

  const list = (await client.get("/categories")).json.data;
  assert.ok(list.some((category:any) => category.id === created.json.data.id));

  const updated = (await client.put(path, { title: "job" })).json.data;
  assert.equal(updated.title, "job");
  assert.equal(updated.description, "office");

  assert.equal((await client.delete(path)).status, 200);
  assert.equal((await client.get(path)).status, 404);
});

test("users cannot reach each other's categories", async () => {
  const owner = await loggedInUser();
  const other = await loggedInUser();
  const { id } = (await owner.client.post("/categories", { title: "private" })).json.data;
  const todo = (await other.client.post("/todos", { title: "task" })).json.data;

  assert.equal((await other.client.get("/categories")).json.data.length, 0);
  assert.equal((await other.client.get(`/categories/${id}`)).status, 404);
  assert.equal((await other.client.put(`/categories/${id}`, { title: "hacked" })).status, 404);
  assert.equal((await other.client.delete(`/categories/${id}`)).status, 404);
  assert.equal((await other.client.post("/todos/assign-category", { task_id: todo.id, category_id: id })).status, 404);
  assert.equal((await owner.client.get(`/categories/${id}`)).json.data.title, "private");
});

test("a category needs a title", async () => {
  const { client } = await loggedInUser();
  assert.equal((await client.post("/categories", { description: "no title" })).status, 400);
});

test("a category can be assigned once, and only to your own todo", async () => {
  const owner = await loggedInUser();
  const other = await loggedInUser();
  const todo = (await owner.client.post("/todos", { title: "task" })).json.data;
  const category = (await owner.client.post("/categories", { title: "home" })).json.data;
  const link = { task_id: todo.id, category_id: category.id };

  assert.equal((await other.client.post("/todos/assign-category", link)).status, 404);
  assert.equal((await owner.client.post("/todos/assign-category", { ...link, category_id: 2147483647 })).status, 404);
  assert.equal((await owner.client.post("/todos/assign-category", link)).status, 200);
  assert.equal((await owner.client.post("/todos/assign-category", link)).status, 409);

  const saved = (await owner.client.get(`/todos/${todo.id}`)).json.data;
  assert.equal(saved.tasksCategories[0].category.title, "home");

  const path = `/todos/${todo.id}/categories/${category.id}`;
  assert.equal((await other.client.delete(path)).status, 404);
  assert.equal((await owner.client.delete(path)).status, 200);
  assert.equal((await owner.client.delete(path)).status, 404);
  assert.equal((await owner.client.get(`/todos/${todo.id}`)).json.data.tasksCategories.length, 0);
  assert.equal((await owner.client.get(`/categories/${category.id}`)).status, 200);
});

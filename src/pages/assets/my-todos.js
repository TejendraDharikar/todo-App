import { api, onSubmit } from "./api.js";

const $ = (selector) => document.querySelector(selector);
const message = $("#message");
const statusFilter = $("#status-filter");
const search = $("#search");
const editDialog = $("#edit-dialog");
const editForm = $("#edit-form");

let page = 1;
let categories = [];
let editing = null;

// Always sets text with textContent, so titles can never be read as html
function element(tag, { text, ...properties } = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  if (text !== undefined) node.textContent = text;
  node.append(...children);
  return node;
}

// for buttons and checkboxes: shows any error at the top of the list
async function run(action) {
  message.textContent = "";
  try {
    await action();
  } catch (error) {
    message.textContent = error.message;
  }
}

function button(text, label, onclick) {
  const node = element("button", { type: "button", text, onclick });
  node.setAttribute("aria-label", label);
  return node;
}

// ---- todos

let latestLoad = 0;

async function loadTodos() {
  const load = ++latestLoad;
  const query = new URLSearchParams({ page });
  if (statusFilter.value) query.set("status", statusFilter.value);
  if (search.value.trim()) query.set("title", search.value.trim());

  const { data, pagination } = await api("GET", `/todos?${query}`);
  if (load !== latestLoad) return; // a newer search has already started

  const pageCount = Math.max(1, Math.ceil(pagination.total / pagination.perPage));
  if (page > pageCount) { // the last todo on the last page was removed
    page = pageCount;
    return loadTodos();
  }

  $("#todo-list").replaceChildren(...data.map(todoItem));
  const filtered = query.has("status") || query.has("title");
  $("#empty").textContent = filtered ? "No todos match." : "Nothing to do yet. Add your first todo above.";
  $("#empty").hidden = data.length > 0;
  $("#pages").hidden = pageCount === 1;
  $("#page-info").textContent = `Page ${page} of ${pageCount}`;
  $("#previous").disabled = page === 1;
  $("#next").disabled = page === pageCount;
}

function todoItem(todo) {
  const done = todo.status === "completed";

  const checkbox = element("input", { type: "checkbox", checked: done });
  checkbox.setAttribute("aria-label", `Completed: ${todo.title}`);
  checkbox.onchange = () => run(async () => {
    checkbox.disabled = true;
    try {
      await api("PATCH", `/todos/${todo.id}`, { status: checkbox.checked ? "completed" : "pending" });
      await loadTodos();
    } catch (error) {
      checkbox.checked = done;
      throw error;
    } finally {
      checkbox.disabled = false;
    }
  });

  const content = element("div", { className: "content" }, element("span", { className: "title", text: todo.title }));
  if (todo.description) content.append(element("p", { text: todo.description }));
  const tags = element("div", { className: "tags" });
  if (todo.status === "in_progress") tags.append(element("span", { className: "status", text: "In progress" }));
  tags.append(...todo.tasksCategories.map(({ category }) => element("span", { text: category.title })));
  content.append(tags);

  return element("li", { className: done ? "todo completed" : "todo" }, checkbox, content,
    element("div", { className: "actions" },
      button("Edit", `Edit ${todo.title}`, () => run(() => openEditor(todo))),
      button("Delete", `Delete ${todo.title}`, () => run(async () => {
        if (!confirm(`Delete "${todo.title}"?`)) return;
        await api("DELETE", `/todos/${todo.id}`);
        await loadTodos();
      })),
    ));
}

onSubmit($("#add-form"), message, async ({ title }) => {
  await api("POST", "/todos", { title });
  $("#add-form").reset();
  // show everything from the start, so the new todo is visible
  statusFilter.value = "";
  search.value = "";
  page = 1;
  await loadTodos();
});

function showFirstPage() {
  page = 1;
  run(loadTodos);
}
statusFilter.onchange = showFirstPage;
let searchTimer;
search.oninput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(showFirstPage, 250);
};
$("#previous").onclick = () => { page--; run(loadTodos); };
$("#next").onclick = () => { page++; run(loadTodos); };

// ---- edit dialog

async function openEditor(todo) {
  await loadCategories(); // someone else may have changed them
  editing = todo;
  editForm.elements.title.value = todo.title;
  editForm.elements.description.value = todo.description ?? "";
  editForm.elements.status.value = todo.status;
  $("#edit-message").textContent = "";

  const assigned = new Set(todo.tasksCategories.map((link) => link.category_id));
  $("#edit-categories").replaceChildren(...categories.map((category) => element("label", {},
    element("input", { type: "checkbox", value: category.id, checked: assigned.has(category.id) }),
    element("span", { text: category.title }))));
  if (categories.length === 0) {
    $("#edit-categories").append(element("span", { className: "muted", text: "No categories yet. Add one below your todos." }));
  }
  editDialog.showModal();
}

onSubmit(editForm, $("#edit-message"), async ({ title, description, status }) => {
  const todo = editing;
  await api("PATCH", `/todos/${todo.id}`, { title, description, status });

  // compare with what is saved now, so saving again after an error works
  const { data: saved } = await api("GET", `/todos/${todo.id}`);
  const assigned = new Set(saved.tasksCategories.map((link) => link.category_id));
  for (const box of $("#edit-categories").querySelectorAll("input")) {
    const id = Number(box.value);
    if (box.checked && !assigned.has(id)) {
      await api("POST", "/todos/assign-category", { task_id: todo.id, category_id: id });
    } else if (!box.checked && assigned.has(id)) {
      await api("DELETE", `/todos/${todo.id}/categories/${id}`);
    }
  }
  editDialog.close();
});
$("#edit-cancel").onclick = () => editDialog.close();
// also runs after Escape, and shows anything that was saved before an error
editDialog.onclose = () => run(loadTodos);

// ---- categories

async function loadCategories() {
  categories = (await api("GET", "/categories")).data;
  $("#category-list").replaceChildren(...categories.map((category) => element("li", {},
    element("span", { className: "content", text: category.title }),
    element("div", { className: "actions" },
      button("Rename", `Rename ${category.title}`, () => run(async () => {
        const title = prompt("Category name", category.title)?.trim();
        if (!title || title === category.title) return;
        await api("PUT", `/categories/${category.id}`, { title });
        await Promise.all([loadCategories(), loadTodos()]);
      })),
      button("Delete", `Delete ${category.title}`, () => run(async () => {
        if (!confirm(`Delete "${category.title}"? It will be removed from everyone's todos.`)) return;
        await api("DELETE", `/categories/${category.id}`);
        await Promise.all([loadCategories(), loadTodos()]);
      })),
    ))));
}

onSubmit($("#category-form"), message, async ({ title }) => {
  await api("POST", "/categories", { title });
  $("#category-form").reset();
  await loadCategories();
});

// ---- start

$("#logout").onclick = () => run(async () => {
  await api("POST", "/users/logout");
  location.replace("/login");
});

run(async () => {
  const { data } = await api("GET", "/users/@me");
  $("#user-name").textContent = data.user.name || data.user.email;
  await Promise.all([loadTodos(), loadCategories()]);
});

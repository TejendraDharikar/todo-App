import { api, logOut, onSubmit } from "./api.js";

const $ = (selector) => document.querySelector(selector);
const detailsForm = $("#details-form");
const passwordForm = $("#password-form");
const deleteForm = $("#delete-form");

let user;

function showUser(updatedUser) {
  user = updatedUser;
  const label = user.name || user.email; // a google account can have no name
  $("#user-name").textContent = label;
  $("#delete-name").textContent = label;
  detailsForm.elements.name.value = user.name ?? "";
  detailsForm.elements.email.value = user.email;
  passwordForm.elements.username.value = label;
}

function showHasPassword(hasPassword) {
  $("#password-heading").textContent = hasPassword ? "Change password" : "Set a password";
  $("#current-password").hidden = !hasPassword;
  passwordForm.elements.currentPassword.disabled = !hasPassword; // disabled fields are not required
}

// like onSubmit, for forms that also say when they have saved
function onSave(form, action) {
  const success = form.querySelector(".success");
  form.addEventListener("submit", () => { success.textContent = ""; });
  onSubmit(form, form.querySelector(".error"), async (fields) => {
    success.textContent = await action(fields);
  });
}

onSave(detailsForm, async ({ name, email }) => {
  showUser((await api("PUT", `/users/${user.id}`, { name, email })).data);
  return "Details saved.";
});

onSave(passwordForm, async ({ currentPassword, password, repeat }) => {
  if (password !== repeat) throw new Error("The new passwords do not match.");
  await api("PUT", `/users/${user.id}`, { currentPassword, password });
  passwordForm.reset();
  showUser(user);
  showHasPassword(true);
  return "Password saved.";
});

onSubmit(deleteForm, deleteForm.querySelector(".error"), async ({ confirmation }) => {
  const expected = user.name || user.email;
  if (confirmation.trim() !== expected.trim()) throw new Error(`Type ${expected} exactly to delete your account.`);
  await api("DELETE", `/users/${user.id}`);
  location.replace("/");
});

async function start() {
  const { data } = await api("GET", "/users/@me");
  showUser(data.user);
  showHasPassword(data.hasPassword);
  $("#settings").hidden = false;
}

const showError = (error) => { $("#message").textContent = error.message; };
$("#logout").onclick = () => logOut().catch(showError);
start().catch(showError);

import { onSubmit, publicApi } from "./api.js";

const message = document.querySelector("#message");

const googleErrors = {
  "email-registered": "That email already has an account here. Log in with your name and password.",
  google: "Google login did not work. Please try again.",
};
message.textContent = googleErrors[new URLSearchParams(location.search).get("error")] ?? "";

onSubmit(document.querySelector("#login-form"), message, async ({ name, password }) => {
  await publicApi("POST", "/users/login", { name, password });
  location.assign("/my-todos");
});

publicApi("GET", "/auth/google/status")
  .then(({ enabled }) => { document.querySelector("#google-login").hidden = !enabled; })
  .catch(() => {}); // the button just stays hidden

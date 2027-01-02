import { onSubmit, publicApi } from "./api.js";

onSubmit(document.querySelector("#sign-up-form"), document.querySelector("#message"), async ({ name, email, password }) => {
  await publicApi("POST", "/users/sign-up", { name, email, password });
  await publicApi("POST", "/users/login", { name, password });
  location.assign("/my-todos");
});

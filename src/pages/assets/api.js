// Shared by every page: talks to the API and keeps the user logged in.

async function send(method, path, body) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: body === undefined ? {} : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, json };
}

function toError({ json }) {
  // validation problems come with a list that says which field is wrong
  const details = (json.errors ?? [])
    .map((issue) => [issue.path?.join("."), issue.message].filter(Boolean).join(": "))
    .join(", ");
  return new Error(details || json.message || "Something went wrong. Please try again.");
}

let refreshing = null;

function refresh() {
  // One refresh at a time: each one replaces the refresh token, so two at once would
  // log the user out. The lock also covers other open tabs, where the browser has it.
  const run = async () => (await send("GET", "/users/refresh-token")).ok;
  refreshing ??= (navigator.locks ? navigator.locks.request("refresh-token", run) : run())
    .finally(() => { refreshing = null; });
  return refreshing;
}

// for login and sign-up, where 401 means wrong details rather than an expired login
export async function publicApi(method, path, body) {
  const res = await send(method, path, body);
  if (!res.ok) throw toError(res);
  return res.json;
}

export async function api(method, path, body) {
  let res = await send(method, path, body);
  if (res.status === 401 && (await refresh())) {
    res = await send(method, path, body);
  }
  if (res.status === 401) {
    location.replace("/login");
    return new Promise(() => {}); // the page is being left, so nothing should continue
  }
  if (!res.ok) throw toError(res);
  return res.json;
}

export async function logOut() {
  await publicApi("POST", "/users/logout");
  location.replace("/login");
}

// Runs an action when a form is submitted, blocking double submits and showing errors
export function onSubmit(form, messageElement, action) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button:not([type=button])");
    if (button.disabled) return;
    button.disabled = true;
    messageElement.textContent = "";
    try {
      await action(Object.fromEntries(new FormData(form)));
    } catch (error) {
      messageElement.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}

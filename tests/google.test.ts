// Google's own servers are replaced here; everything on our side is real.
import "./googleEnv";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "crypto";
import { Client, loggedInUser, useServer } from "./helpers";
import passport from "../src/googleAuth/passport";

useServer();

let profile:any;
const strategy = (passport as any)._strategy("google");
strategy._oauth2.getOAuthAccessToken = (_code:any, _params:any, done:any) => done(null, "access", "refresh", {});
strategy.userProfile = (_token:any, done:any) => done(null, profile);

function newProfile(){
  const id = randomUUID();
  return { id, displayName: `google-${id}`, emails: [{ value: `${id}@example.com` }], photos: [{ value: "https://example.com/a.png" }] };
}

async function googleLogin(googleProfile:any, forgedState?:string){
  profile = googleProfile;
  const client = new Client();
  const redirect = await client.get("/auth/google");
  assert.equal(redirect.status, 302);
  const location = new URL(redirect.headers.get("location")!);
  assert.equal(location.host, "accounts.google.com");
  const state = forgedState ?? location.searchParams.get("state")!;
  const res = await client.get(`/auth/google/callback?code=x&state=${encodeURIComponent(state)}`);
  const user = (await client.get("/users/@me")).json.data?.user;
  return { client, res, user };
}

test("google login creates one account and a working session", async () => {
  const googleProfile = newProfile();
  const first = await googleLogin(googleProfile);
  assert.equal(first.res.headers.get("location"), "/my-todos", first.res.text);
  assert.equal((await first.client.post("/todos", { title: "from google" })).status, 200);

  const second = await googleLogin(googleProfile);
  assert.equal(second.user.id, first.user.id);
});

test("a google name that is already taken does not block login", async () => {
  const googleProfile = newProfile();
  await googleLogin(googleProfile);
  const { res, user } = await googleLogin({ ...newProfile(), displayName: googleProfile.displayName });
  assert.equal(res.headers.get("location"), "/my-todos", res.text);
  assert.equal(user.name, null);
});

test("google login does not take over an existing password account", async () => {
  const { details } = await loggedInUser();
  const { client, res } = await googleLogin({ ...newProfile(), emails: [{ value: details.email }] });
  assert.equal(res.headers.get("location"), "/login?error=email-registered");
  assert.equal(client.cookies.has("accessToken"), false);
});

test("a forged state or a cancelled login is rejected", async () => {
  const { client, res } = await googleLogin(newProfile(), "forged");
  assert.equal(res.headers.get("location"), "/login?error=google");
  assert.equal(client.cookies.has("accessToken"), false);
  const cancelled = await new Client().get("/auth/google/callback?error=access_denied");
  assert.equal(cancelled.headers.get("location"), "/login?error=google");
});

test("a google account cannot be used with a password", async () => {
  const googleProfile = newProfile();
  await googleLogin(googleProfile);
  // sign-up names are capped at 50 characters, and so is login
  assert.ok(googleProfile.displayName.length <= 50);
  const res = await new Client().post("/users/login", { name: googleProfile.displayName, password: "whatever" });
  assert.equal(res.status, 401);
});

test("a google account can add a password without having one already", async () => {
  const { client, user } = await googleLogin(newProfile());
  assert.equal((await client.get("/users/@me")).json.data.hasPassword, false);
  assert.equal((await client.put(`/users/${user.id}`, { password: "new-password" })).status, 200);
  assert.equal((await client.get("/users/@me")).json.data.hasPassword, true);
  assert.equal((await new Client().post("/users/login", { name: user.name, password: "new-password" })).status, 200);
});

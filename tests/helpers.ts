import "./testEnv";
import { after, before } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "crypto";
import type { Server } from "http";
import type { AddressInfo } from "net";
import { app } from "../src/app.express";
import { prisma } from "../src/lib/prisma";

export { prisma };

let server:Server;
let baseUrl = "";

// call once at the top of each test file
export function useServer(){
  before(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => resolve());
    });
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  });
}

// a small http client that keeps cookies, like a browser does
export class Client {
  cookies = new Map<string,string>();

  async request(method:string, path:string, body?:unknown, headers:Record<string,string> = {}){
    const res = await fetch(baseUrl + path, {
      method,
      redirect: "manual",
      headers: {
        ...(body !== undefined && { "content-type": "application/json" }),
        cookie: [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; "),
        ...headers,
      },
      ...(body !== undefined && { body: typeof body === "string" ? body : JSON.stringify(body) }),
    });

    for(const cookie of res.headers.getSetCookie()){
      const pair = cookie.split(";")[0]!;
      const name = pair.slice(0, pair.indexOf("="));
      const value = pair.slice(pair.indexOf("=") + 1);
      if(value) this.cookies.set(name, value);
      else this.cookies.delete(name);
    }

    const text = await res.text();
    let json:any = null;
    try { json = JSON.parse(text); } catch { /* html page or redirect */ }
    return { status: res.status, headers: res.headers, text, json };
  }

  get(path:string, headers?:Record<string,string>){ return this.request("GET", path, undefined, headers); }
  post(path:string, body?:unknown){ return this.request("POST", path, body); }
  put(path:string, body?:unknown){ return this.request("PUT", path, body); }
  patch(path:string, body?:unknown){ return this.request("PATCH", path, body); }
  delete(path:string){ return this.request("DELETE", path); }
}

// test files run at the same time on one database, so every user needs unique details
export function newUserDetails(){
  const name = `user-${randomUUID()}`;
  return { name, email: `${name}@example.com`, password: "first-password" };
}

export async function loggedInUser(){
  const details = newUserDetails();
  const client = new Client();
  const signUp = await client.post("/users/sign-up", details);
  assert.equal(signUp.status, 200, signUp.text);
  const login = await client.post("/users/login", { name: details.name, password: details.password });
  assert.equal(login.status, 200, login.text);
  return { client, details, id: signUp.json.data.id as number };
}

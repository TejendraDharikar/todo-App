import { PrismaClient } from "../generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { ENV } from "./env";

const dbUrl = new URL(ENV.DATABASE_URL);

const adapter = new PrismaMariaDb({
  user:decodeURIComponent(dbUrl.username),
  password:decodeURIComponent(dbUrl.password),
  port:Number(dbUrl.port) || 3306,
  host:dbUrl.hostname,
  database:dbUrl.pathname.slice(1),
  connectionLimit: 5,
  // the driver allows 1 second by default, too little for a hosted database that was asleep
  connectTimeout: 5_000,
  // same setting that the prisma command line reads from the url
  ssl: dbUrl.searchParams.get("sslaccept")==="strict",
  // MySQL 8 needs this to log in over a connection without TLS
  allowPublicKeyRetrieval: true,
})
export const prisma = new PrismaClient({ 
  adapter,
  // never return the password hash unless a query asks for it
  omit: {
    users: { password: true },
  },
});

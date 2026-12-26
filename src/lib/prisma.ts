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

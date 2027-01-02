import {config} from 'dotenv';
import z from 'zod';

config({
  path:".env",
  quiet:true,
});

const ENV_Schema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().int().default(4000),
  DATABASE_URL: z.string(),
  // how many proxies (nginx, a hosting platform...) requests pass through
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),

  JWT_SECRET: z.string().default("key"),
  JWT_EXPIRTATION_TIME_IN_SECONDS: z.coerce.number().default(900),
  JWT_TOKEN_COOKIE_AGE_IN_SECONDS: z.coerce.number().default(900),
  REFRESH_TOKEN_EXPIRATION_TIME_IN_SECONDS: z.coerce.number().default(604800),
  REFRESH_TOKEN_COOKIE_AGE_IN_SECONDS: z.coerce.number().default(604800),
  SESSION_SECRET: z.string().default("supersecret"),

  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

// treat "KEY=" in .env the same as a missing key, so the defaults apply
const definedEnv = Object.fromEntries(
  Object.entries(process.env).filter(([, value]) => value !== "")
);

export const ENV = ENV_Schema.parse(definedEnv);

export const isProduction = ENV.NODE_ENV === "production";

if (isProduction && (!definedEnv.JWT_SECRET || !definedEnv.SESSION_SECRET)) {
  throw new Error("JWT_SECRET and SESSION_SECRET must be set in production");
}

// Points the app at a separate test database. Import this before anything from src/.
import { config } from "dotenv";

config({ path: ".env", quiet: true });

function getTestDatabaseUrl(){
  if(process.env.TEST_DATABASE_URL){
    return process.env.TEST_DATABASE_URL;
  }
  if(!process.env.DATABASE_URL){
    throw new Error("set DATABASE_URL or TEST_DATABASE_URL to run the tests");
  }
  const url = new URL(process.env.DATABASE_URL);
  if(!url.pathname.endsWith("_test")){
    url.pathname += "_test";
  }
  return url.toString();
}

const testUrl = getTestDatabaseUrl();

// prepareDb.ts empties this database, so refuse anything not clearly meant for tests
if(!new URL(testUrl).pathname.endsWith("_test")){
  throw new Error("the test database name must end with _test");
}

process.env.DATABASE_URL = testUrl;
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret";
process.env.SESSION_SECRET = "test-session-secret";
// a test file can set the TEST_ values before importing this one
process.env.TRUST_PROXY_HOPS = process.env.TEST_TRUST_PROXY_HOPS ?? "0";
process.env.GOOGLE_CLIENT_ID = process.env.TEST_GOOGLE_CLIENT_ID ?? "";
process.env.GOOGLE_CLIENT_SECRET = process.env.TEST_GOOGLE_CLIENT_ID ? "test-secret" : "";

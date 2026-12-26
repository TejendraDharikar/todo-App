// Runs before "npm test": creates/migrates the test database and empties it.
import "./testEnv";
import { execSync } from "child_process";
import { prisma } from "../src/lib/prisma";

async function main(){
  execSync("npx prisma migrate deploy", { stdio: ["ignore", "ignore", "inherit"] });
  // tasks, sessions and category links are removed by the cascades
  await prisma.users.deleteMany();
  await prisma.categories.deleteMany();
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

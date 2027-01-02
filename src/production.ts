// "npm start" runs this file. Defaulting to production here means that a host where nobody
// set NODE_ENV still gets https-only cookies and refuses to start with the built-in secrets.
process.env.NODE_ENV ??= "production";

// imported after the line above on purpose, because the app reads NODE_ENV as it loads
import("./main.express.js").catch((error) => {
  console.error(error);
  process.exit(1);
});

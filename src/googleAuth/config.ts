import { Application } from "express";
import session from "express-session";
import passport from "passport";
import { ENV, isProduction } from "../lib/env";

// This session only holds the OAuth "state" value while the user is at google.
// Once they are back, login works through the same token cookies as /users/login.
export function passportConfig(app:Application){
app.use(
  "/auth/google",
  session({
    secret: ENV.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: isProduction, sameSite: "lax", maxAge: 10*60*1000 },
  })
);

app.use(passport.initialize());
}

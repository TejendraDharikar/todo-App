import { Application,Request,Response,NextFunction } from "express";
import passport, { isGoogleLoginEnabled } from "./passport";
import { HttpError } from "../lib/httpError";
import { startSession } from "../lib/session";
import { logoutUserController } from "../controllers/users/logoutUser.controller";

function checkGoogleLoginEnabled(req:Request,res:Response,next:NextFunction){
  if(!isGoogleLoginEnabled){
    throw new HttpError(503,"google login is not configured");
  }
  next();
}

export function authRouter(app:Application) {
  // lets the login page hide its google button
app.get("/auth/google/status", (req, res) => {
  res.json({ enabled:isGoogleLoginEnabled });
});

  // Step 1: Redirect to Google
app.get("/auth/google",
  checkGoogleLoginEnabled,
  passport.authenticate("google", { 
    scope: ["profile", "email"],
    prompt:"consent",
    // prompt:"select_account",
    session:false,
   })
);

// Step 2: Google redirects back here
app.get("/auth/google/callback",
  checkGoogleLoginEnabled,
  passport.authenticate("google", { session:false, failureRedirect:"/login?error=google" }),
  async (req:Request, res:Response) => {
    // Successful authentication
    await startSession(res,req.user!.id);
    res.redirect("/my-todos");
  },
  // the browser is on this url, so send it to a page instead of showing json
  (err:unknown,req:Request,res:Response,next:NextFunction) => {
    if(err instanceof HttpError && err.status===409){
      return res.redirect("/login?error=email-registered");
    }
    console.error(err);
    res.redirect("/login?error=google");
  }
);

app.get("/logout", logoutUserController);

}

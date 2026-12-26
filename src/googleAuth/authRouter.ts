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
  passport.authenticate("google", { session:false }),
  async (req, res) => {
    // Successful authentication
    const tokens = await startSession(res,req.user!.id);
    res.json({
      message:"logged in !!",
      data:{ ...req.user, token:tokens },
    });
  }
);

app.get("/logout", logoutUserController);

}

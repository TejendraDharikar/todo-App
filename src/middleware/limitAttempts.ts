import { Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { HttpError } from "../lib/httpError";

const WINDOW_IN_MINUTES = 15;

// Counts only failed attempts. The counts are kept in memory, so they start again
// when the app restarts, and each running copy of the app counts on its own.
function limitFailures(options:{
  max:number;
  failedStatus:number;
  key:(req:Request)=>string;
  skip?:(req:Request)=>boolean;
}){
  return rateLimit({
    windowMs:WINDOW_IN_MINUTES*60*1000,
    limit:options.max,
    keyGenerator:options.key,
    skip:options.skip ?? (() => false),
    skipSuccessfulRequests:true,
    requestWasSuccessful:(req,res) => res.statusCode!==options.failedStatus,
    standardHeaders:"draft-8",
    legacyHeaders:false,
    handler:(req,res,next) => {
      next(new HttpError(429,`too many failed attempts, please try again in ${WINDOW_IN_MINUTES} minutes`));
    },
  });
}

// Per address, not per user name: otherwise anyone could lock a user out
// by entering wrong passwords for them.
export const limitLoginAttempts = limitFailures({
  max:20,
  failedStatus:401,
  key:(req) => ipKeyGenerator(req.ip ?? "unknown"),
});

// The current password can be guessed here too. Must run after checkAuth.
export const limitPasswordChangeAttempts = limitFailures({
  max:10,
  failedStatus:403,
  key:(req) => String(req.user!.id),
  skip:(req) => !req.body?.password,
});

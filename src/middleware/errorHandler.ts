import { Request,Response,NextFunction } from "express";
import { Prisma } from "../generated/prisma/client";
import { HttpError } from "../lib/httpError";

export function notFoundHandler(req:Request,res:Response){
  res.status(404).json({message:`${req.method} ${req.path} not found`});
}

// express only treats this as an error handler if it has 4 parameters
export function errorHandler(err:any,req:Request,res:Response,next:NextFunction){
  if(res.headersSent){
    return next(err);
  }

  if(err instanceof HttpError){
    res.status(err.status).json({message:err.message,errors:err.errors});
    return;
  }

  if(err instanceof Prisma.PrismaClientKnownRequestError && err.code==="P2002"){
    res.status(409).json({message:"already exists"});
    return;
  }

  // e.g. express.json() rejecting a malformed body
  if(err?.expose && err.status>=400 && err.status<500){
    res.status(err.status).json({message:err.message});
    return;
  }

  console.error(err);
  res.status(500).json({message:"something went wrong"});
}

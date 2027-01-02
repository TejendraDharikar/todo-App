import { Request,Response,NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/httpError";
import { verifyAccessToken, verifyRefreshToken } from "../lib/token";
import { getAccessToken, getRefreshToken } from "../lib/session";

export async function checkAuth(req:Request,res:Response,next:NextFunction){
  const token = getAccessToken(req);
  if(!token){
    throw new HttpError(401,"you are not logged in!");
  }

  const payload = verifyAccessToken(token);
  if(!payload){
    throw new HttpError(401,"Error verifying token ! please login again.");
  }

  const userSession = await prisma.userSession.findUnique({
    where:{id:payload.sessionId},
    include:{user:true},
  });
  if(!userSession || userSession.user_id!==payload.id){
    throw new HttpError(401,"your session not found !! please login in again");
  }

  req.user=userSession.user;
  res.locals.sessionId=userSession.id;
  next();
}

export async function checkRefreshToken(req:Request,res:Response,next:NextFunction){
  const token = getRefreshToken(req);
  if(!token){
    throw new HttpError(401,"you are not logged in! your token has expired ! please login again");
  }

  if(!verifyRefreshToken(token)){
    throw new HttpError(401,"Error verifying token ! please login again.");
  }

  const userSession = await prisma.userSession.findFirst({
    where:{session_id:token},
    include:{user:true},
  });
  if(!userSession){
    throw new HttpError(401,"your session not found !! please login in again");
  }

  req.user=userSession.user;
  res.locals.sessionId=userSession.id;
  next();
}

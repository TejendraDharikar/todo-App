import  jwt  from "jsonwebtoken";
import { randomUUID } from "crypto";
import { ENV } from "./env";

// sessionId is the UserSession row, so logging out also invalidates the access token
export type TAccessTokenPayload={
  type:"access";
  id:number;
  sessionId:number;
}

export type TRefreshTokenPayload={
  type:"refresh";
  id:number;
}

type TTokenPayload = TAccessTokenPayload | TRefreshTokenPayload;

export function generateAccessToken(userId:number,sessionId:number){
  const payload:TAccessTokenPayload = {type:"access",id:userId,sessionId};
  return jwt.sign(payload,ENV.JWT_SECRET,{
    expiresIn:ENV.JWT_EXPIRTATION_TIME_IN_SECONDS,//in second
  });
}

export function generateRefreshToken(userId:number){
  const payload:TRefreshTokenPayload = {type:"refresh",id:userId};
  return jwt.sign(payload,ENV.JWT_SECRET,{
    expiresIn:ENV.REFRESH_TOKEN_EXPIRATION_TIME_IN_SECONDS,//in second
    jwtid:randomUUID(), // two logins in the same second must not get the same token
  });
}

function verifyToken(token:string){
 try {
   return jwt.verify(token,ENV.JWT_SECRET) as TTokenPayload;
 } catch {
  return null;
 }
}

export function verifyAccessToken(token:string){
  const payload = verifyToken(token);
  return payload?.type==="access" ? payload : null;
}

export function verifyRefreshToken(token:string){
  const payload = verifyToken(token);
  return payload?.type==="refresh" ? payload : null;
}

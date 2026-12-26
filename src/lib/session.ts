import { CookieOptions, Request, Response } from "express";
import { prisma } from "./prisma";
import { ENV, isProduction } from "./env";
import { generateAccessToken, generateRefreshToken } from "./token";

const cookieOptions:CookieOptions = {
  httpOnly:true,
  secure:isProduction,
  sameSite:"lax",
  path:"/",
};

export function getAccessToken(req:Request){
  return (req.cookies.accessToken || req.headers.token) as string | undefined;
}

export function getRefreshToken(req:Request){
  // node lowercases every header name
  return (req.cookies.refreshToken || req.headers.refreshtoken) as string | undefined;
}

function setTokenCookies(res:Response,accessToken:string,refreshToken:string){
  res.cookie("accessToken",accessToken,{
    ...cookieOptions,
    maxAge:ENV.JWT_TOKEN_COOKIE_AGE_IN_SECONDS*1000,//in ms
  });
  res.cookie("refreshToken",refreshToken,{
    ...cookieOptions,
    maxAge:ENV.REFRESH_TOKEN_COOKIE_AGE_IN_SECONDS*1000,//in ms
  });
}

export function clearTokenCookies(res:Response){
  res.clearCookie("accessToken",cookieOptions);
  res.clearCookie("refreshToken",cookieOptions);
}

// used by both password login and google login
export async function startSession(res:Response,userId:number){
  const refreshToken = generateRefreshToken(userId);
  const session = await prisma.userSession.create({
    data:{
      user_id:userId,
      session_id:refreshToken,
    }
  });
  const accessToken = generateAccessToken(userId,session.id);
  setTokenCookies(res,accessToken,refreshToken);
  return {accessToken,refreshToken};
}

// swaps the refresh token, so the old one stops working
export async function rotateSession(res:Response,userId:number,sessionId:number){
  const refreshToken = generateRefreshToken(userId);
  await prisma.userSession.update({
    where:{id:sessionId},
    data:{session_id:refreshToken},
  });
  const accessToken = generateAccessToken(userId,sessionId);
  setTokenCookies(res,accessToken,refreshToken);
  return {accessToken,refreshToken};
}

import { Request,Response } from "express";
import { prisma } from "../../lib/prisma";
import { verifyAccessToken } from "../../lib/token";
import { clearTokenCookies, getAccessToken, getRefreshToken } from "../../lib/session";

// does not need checkAuth: logging out must still work once the access token has expired
export async function logoutUserController(req:Request,res:Response){
  const refreshToken = getRefreshToken(req);
  const accessToken = getAccessToken(req);
  const accessPayload = accessToken ? verifyAccessToken(accessToken) : null;

  if(refreshToken){
    await prisma.userSession.deleteMany({where:{session_id:refreshToken}});
  }
  if(accessPayload){
    await prisma.userSession.deleteMany({where:{id:accessPayload.sessionId}});
  }

  clearTokenCookies(res);

  res.json({
    message:"you are logged out !!",
  })
}

import { Request, Response } from "express";
import { rotateSession } from "../../lib/session";

export async function refreshTokenController(req:Request,res:Response){
const tokens = await rotateSession(res,req.user!.id,res.locals.sessionId);

res.json({
    message:"token refreshed successfully",
    data:tokens,
});
}

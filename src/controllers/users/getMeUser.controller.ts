import { Request,Response } from "express";
import { getAccessToken } from "../../lib/session";
import { getPasswordHash } from "../../prisma-models/user.model";


export async function getMeUserController(req:Request,res:Response){
  res.json({
    message:"you are logged in !!",
    data:{
      token:getAccessToken(req),
      user:req.user,
      // false for accounts created with google
      hasPassword:Boolean(await getPasswordHash(req.user!.id)),
    },
  })
}

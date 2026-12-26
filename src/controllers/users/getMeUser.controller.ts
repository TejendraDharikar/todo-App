import { Request,Response } from "express";
import { getAccessToken } from "../../lib/session";


export async function getMeUserController(req:Request,res:Response){
  res.json({
    message:"you are logged in !!",
    data:{
      token:getAccessToken(req),
      user:req.user,
    },
  })
}

import { Request,Response } from "express";
import { z } from "zod";
import { loginUser } from "../../prisma-models/user.model";
import { validate } from "../../lib/validate";
import { startSession } from "../../lib/session";

const loginUserSchema=z.object({
  name:z.string().min(2).max(50),
  password:z.string().min(6).max(1000)
});

export type TloginUserSchema = z.infer<typeof loginUserSchema>


export async function loginUserController(req:Request,res:Response){
const user = await loginUser(validate(loginUserSchema,req.body));
const tokens = await startSession(res,user.id);

res.json({
  message:"logged in !!",
  data:{
    ...user,
    token:tokens,
  },
})
}

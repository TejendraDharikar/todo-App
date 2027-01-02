import { Request,Response } from "express";
import { z } from "zod"; 
import { updateUser } from "../../prisma-models/user.model";
import { validate } from "../../lib/validate";

const UpdateUserSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).max(70).optional(),
  // needed to change the password
  currentPassword: z.string().max(1000).optional(),
});

export type TUpdateUserSchema = z.infer<typeof UpdateUserSchema>;

export async function updateUserController(req:Request,res:Response){
  const paramsUserId = parseInt(req.params.userId as string);
   const userId=req.user?.id;

  if(!userId){
    res.status(401).json({
message:`u are not authorized`
    });
    return;
  };

  if(paramsUserId!==userId){
 res.status(401).json({
message:`you can only update your user detail`
    });
    return;
  };

  const data=validate(UpdateUserSchema,req.body);

  const updatedUser=await updateUser(userId,res.locals.sessionId,data);

  res.json({
    message: "User updated successfully",
    data:updatedUser,
  })
    }
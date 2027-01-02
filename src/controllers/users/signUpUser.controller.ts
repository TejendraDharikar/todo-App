import { Request, Response } from "express";
import {z } from "zod";
import { createUser } from "../../prisma-models/user.model";
import { hashPassword } from "../../lib/hash";
import { validate } from "../../lib/validate";

const SignUpUserSchema = z.object({
  email:z.string().email(),
  name:z.string().min(2).max(50),
  password:z.string().min(6).max(70),
 
})


export type TSignUpUserSchema = z.infer<typeof SignUpUserSchema>;

export async function signUpUserController(req:Request,res:Response){
  const data = validate(SignUpUserSchema,req.body);

//hashing the password
const hashedPassword=await hashPassword(data.password);

// data is valid 
const user = await createUser({
  ...data,
 password:hashedPassword,
});
 console.log("POST /users/sign-up hit");

    res.json({
        message:"user signed up successfully",
        data:user,
    });
};
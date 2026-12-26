import { Request,Response } from "express";
import { z } from "zod";
import { createTodo } from "../../prisma-models/todo.model";
import { TaskStatus } from "../../generated/prisma/enums";
import { validate } from "../../lib/validate";

// import { createTodo } from "../sql-models/todo.model";
// import { createTodo } from "../models/todo.model";

const CreateTodoSchema=z.object({
  title:z.string().min(1).max(191),
  status:z.enum(TaskStatus).default("pending"),
  description:z.string().nullish(),
});

export type CreateTodoInput=z.infer<typeof CreateTodoSchema>;

export const createTodoController=async(req:Request,res:Response)=>{
const body =validate(CreateTodoSchema,req.body);

const createdtodo =await createTodo(req.user!.id,body);

// if(createdtodo.status==='COMPLETED'){
//  sendEmailNotificationToUser();
// }

 res.json({
    message: "posting done",
    data:createdtodo,
  });
};
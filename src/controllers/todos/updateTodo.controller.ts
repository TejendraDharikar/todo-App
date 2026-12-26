import { Request,Response } from "express";
import { z } from "zod";
import { updateTodo } from "../../prisma-models/todo.model";
import { TaskStatus } from "../../generated/prisma/enums";
import { parseId, validate } from "../../lib/validate";
// import { updateTodo } from "../sql-models/todo.model";

const UpdateTodoSchema=z.object({
  title:z.string().min(1).max(191).optional(),
  status:z.enum(TaskStatus).optional(),
  description:z.string().nullish(),
});

export type UpdateTodoInput=z.infer<typeof UpdateTodoSchema>;

export const updateTodoController=async (req:Request,res:Response)=>{
  const todoId=parseId(req.params.todoId);
  const body = validate(UpdateTodoSchema,req.body);

  const updatedtodo=await updateTodo(todoId,req.user!.id,body);

  res.json({
    message:"edited successfully",
    data:updatedtodo,
  });
};

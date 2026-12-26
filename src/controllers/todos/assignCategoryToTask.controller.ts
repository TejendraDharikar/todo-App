import { Request,Response } from "express";
import { z } from "zod";
import { assignCategoryToTask } from "../../prisma-models/todo.model";
import { validate } from "../../lib/validate";

const AssignCategoryToTaskSchema=z.object({
  task_id:z.number().int().positive(),
  category_id:z.number().int().positive(),
});

export type AssignCategoryToTaskInput=z.infer<typeof AssignCategoryToTaskSchema>;

export async function assignCategoryToTaskController(req:Request,res:Response) {
  const body=validate(AssignCategoryToTaskSchema,req.body);

const assigned =await assignCategoryToTask(req.user!.id,body);

res.json({
  data:assigned,
  message:"assigned category to task!!",
});
};
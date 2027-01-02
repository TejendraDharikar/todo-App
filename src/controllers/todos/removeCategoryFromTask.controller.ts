import { Request,Response } from "express";
import { removeCategoryFromTask } from "../../prisma-models/todo.model";
import { parseId } from "../../lib/validate";

export async function removeCategoryFromTaskController(req:Request,res:Response) {
  const todoId=parseId(req.params.todoId);
  const categoryId=parseId(req.params.categoryId);

  await removeCategoryFromTask(req.user!.id,todoId,categoryId);

res.json({
  message:"removed category from task!!",
});
};

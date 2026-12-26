import { Request,Response } from "express"
import { getTodoById } from "../../prisma-models/todo.model";
import { parseId } from "../../lib/validate";

// import { getTodoById } from "../sql-models/todo.model";


export const getTodoByIdController =async (req:Request,res:Response)=>{
  const todoId=parseId(req.params.todoId);

const todo= await getTodoById(todoId,req.user!.id);
res.json({
  message:"data fetched by id",
  data: todo,
});
};

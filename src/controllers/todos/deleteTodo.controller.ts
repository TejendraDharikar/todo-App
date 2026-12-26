import { Request,Response } from "express";
import { deleteTodo } from "../../prisma-models/todo.model";
import { parseId } from "../../lib/validate";

// import { deleteTodo } from "../sql-models/todo.model";

export const deleteTodoController=async(req:Request,res:Response)=>{
const todoId= parseId(req.params.todoId);

const deletedtodo= await deleteTodo(todoId,req.user!.id);

res.json({
  message:"deleted successfully",
  data:deletedtodo
});
};

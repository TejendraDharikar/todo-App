
import {Request,Response} from 'express';
import { z } from 'zod';
import { getAllTodos } from '../../prisma-models/todo.model';
import { TaskStatus } from '../../generated/prisma/enums';
import { validate } from '../../lib/validate';

// import { getAllTodos } from '../sql-models/todo.model';

const GetAllTodosQuerySchema=z.object({
  status:z.enum(TaskStatus).optional(),
  completed_at:z.coerce.date().optional(), //"yyyy-mm-dd"
  title:z.string().optional(),
  page:z.coerce.number().int().min(1).default(1),
});

export const getAllTodosController = async(req:Request, res:Response) => {
  const query=validate(GetAllTodosQuerySchema,req.query); // GET /todos?status=completed&completed_at=2025-11-01&title=database&page=1
  
  const {status,completed_at,title,page:pageNum}=query;
const perPage= 10;

  const todosRes =await getAllTodos(req.user!.id,{
    status:status,
    completed_at,
    title,
  },{
    page:pageNum,
    perPage:perPage,
  });

  res.json({
message:"data fetched",
data:todosRes.getTodos,
pagination:{
  page:pageNum,
  perPage:perPage,
  total:todosRes.totalTasks,
},
  });
};
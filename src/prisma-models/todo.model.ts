import { AssignCategoryToTaskInput } from "../controllers/todos/assignCategoryToTask.controller";
import { Prisma, TaskStatus } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/httpError";
import { CreateTodoInput } from "../controllers/todos/createTodo.controller";
import { UpdateTodoInput } from "../controllers/todos/updateTodo.controller";
import { getCategoryById } from "./category.model";



export async function createTodo(userId:number,data:CreateTodoInput){
const createdTask = await prisma.tasks.create({
  data:{
    title: data.title,
    status: data.status,
    description: data.description || null,
    completed_at: data.status==="completed" ? new Date() : null,
    user_id: userId,
  },
})
return createdTask;
}

type TGetAllTodosWhereInput = {
  status?:TaskStatus | undefined;
  completed_at?:Date | undefined;
  title?:string | undefined;
}
type TGetAllTodosPaginationInput={
page:number;
perPage:number;
}

export  async function getAllTodos(userId:number,whereInput:TGetAllTodosWhereInput,
  pagination:TGetAllTodosPaginationInput
){
let tempWhereInput :Prisma.tasksWhereInput={user_id:userId};

if(whereInput.status){
  tempWhereInput.status=whereInput.status
}

if(whereInput.completed_at){
  tempWhereInput.completed_at={
    gte:whereInput.completed_at
}
}

if(whereInput.title){
  tempWhereInput.title={
    contains:whereInput.title,
  }
}

// perPage=10
// total=35
// page=1


//page: 1  2   3   4
//skip: 0  10  20  30
//formula: (pageNum - 1) * perpage
const totalTasks = await prisma.tasks.count({
  where : tempWhereInput
});
  const getTodos = await prisma.tasks.findMany({
    where:tempWhereInput,
    take:pagination.perPage,
    skip:(pagination.page-1)*pagination.perPage,
    // not only by id: TiDB can give a newer todo a lower id
    orderBy:[{created_at:"desc"},{id:"desc"}],
    include:{
      user:{
        select:{
          id:true,
          email:true,
        }
      },
      tasksCategories:{
        include:{category:true}
      }
    }
  });
  return {getTodos,totalTasks};
}

// every lookup includes the owner, so another user's task looks like it does not exist
export async function getTodoById(id:number,userId:number){
  const todo =await prisma.tasks.findFirst({
    where:{
      id,
      user_id:userId,
    },
    include:{
      tasksCategories:{
        include:{category:true}
      }
    }
  });
  if(!todo){
    throw new HttpError(404,`task with id-${id} not found`);
  }
  return todo;
};

export async function updateTodo(id:number,userId:number,data:UpdateTodoInput){
  const todoFound=await getTodoById(id,userId);

  const updateData:Prisma.tasksUpdateInput={};
  if(data.title!==undefined) updateData.title=data.title;
  if(data.description!==undefined) updateData.description=data.description;
  if(data.status!==undefined && data.status!==todoFound.status){
    updateData.status=data.status;
    updateData.completed_at=data.status==="completed" ? new Date() : null;
  }

  const updatedTodo=await prisma.tasks.update({
    where:{
      id
    },
    data:updateData, 
  });
  return updatedTodo;
};

export async function deleteTodo(id:number,userId:number){
  await getTodoById(id,userId);

  const deletedTodo =await prisma.tasks.delete({
    where:{
      id,
    },
  });
  return deletedTodo;
}


export async function assignCategoryToTask(userId:number,data:AssignCategoryToTaskInput){
  await getTodoById(data.task_id,userId);
  await getCategoryById(data.category_id,userId);

  const assigned =await prisma.tasks_categories.create({
    data:data,
    include:{
      task:true,
      category:true
    },
  });
  return assigned;
};

export async function removeCategoryFromTask(userId:number,taskId:number,categoryId:number){
  await getTodoById(taskId,userId);

  const removed =await prisma.tasks_categories.deleteMany({
    where:{
      task_id:taskId,
      category_id:categoryId,
    },
  });
  if(removed.count===0){
    throw new HttpError(404,`task with id-${taskId} does not have category with id-${categoryId}`);
  }
};

import { Application } from "express";
import { createTodoController } from "../controllers/todos/createTodo.controller";
import { deleteTodoController } from "../controllers/todos/deleteTodo.controller";
import { getAllTodosController } from "../controllers/todos/getAllTodos.controller";
import { getTodoByIdController } from "../controllers/todos/getTodoById.controller";
import { updateTodoController } from "../controllers/todos/updateTodo.controller";
import { assignCategoryToTaskController } from "../controllers/todos/assignCategoryToTask.controller";
import { removeCategoryFromTaskController } from "../controllers/todos/removeCategoryFromTask.controller";
import { checkAuth } from "../middleware/checkAuth";


export function todoRouters(app:Application){
  app.post('/todos',checkAuth,createTodoController);
app.get('/todos',checkAuth,getAllTodosController);
app.get('/todos/:todoId',checkAuth,getTodoByIdController);
app.delete('/todos/:todoId',checkAuth,deleteTodoController);
app.patch('/todos/:todoId',checkAuth,updateTodoController); 

app.post("/todos/assign-category",checkAuth,assignCategoryToTaskController); 
app.delete("/todos/:todoId/categories/:categoryId",checkAuth,removeCategoryFromTaskController);
};
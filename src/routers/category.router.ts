import { Application } from "express";
import { getAllCategoriesController } from "../controllers/categories/getAllCategories.controller";
import { getCategoryByIdController } from "../controllers/categories/getCategoryById.controller";
import { createCategoryController } from "../controllers/categories/createCategory.controller";
import { updateCategoryController } from "../controllers/categories/updateCategory.controller";
import { deleteCategoryController } from "../controllers/categories/deleteCategory.controller";
import { checkAuth } from "../middleware/checkAuth";


export function createCategoryRouter(app:Application){
app.get("/categories",checkAuth,getAllCategoriesController);
app.get("/categories/:categoryId",checkAuth,getCategoryByIdController);
app.post("/categories",checkAuth,createCategoryController);
app.put("/categories/:categoryId",checkAuth,updateCategoryController);
app.delete("/categories/:categoryId",checkAuth,deleteCategoryController);
}
import { Request, Response } from "express";
import { deleteCategory } from "../../prisma-models/category.model";
import { parseId } from "../../lib/validate";

export async function deleteCategoryController(req:Request,res:Response){
    const params=req.params;
    const categoryId= parseId(params.categoryId);  
    const deletedCategory= await deleteCategory(categoryId,req.user!.id);

    res.json({
      message:"category deleted successfully",
      data:deletedCategory,
    });
  };
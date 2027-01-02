import { Request,Response } from "express";
import { getCategoryById } from "../../prisma-models/category.model";
import { parseId } from "../../lib/validate";

export async function getCategoryByIdController(req:Request,res:Response){

const categoryId=parseId(req.params.categoryId);

const category=await getCategoryById(categoryId,req.user!.id)
res.json({
  data:category,
  message:"category fetched!",
});
};
import { Request,Response } from "express";
import { z } from "zod";
import { updateCategory } from "../../prisma-models/category.model";
import { parseId, validate } from "../../lib/validate";


const UpdateCategorySchema=z.object({
    title:z.string().min(1).max(191).optional(),
    description:z.string().max(191).optional(),
});

export type UpdateCategoryInput=z.infer<typeof UpdateCategorySchema>;

export const updateCategoryController=async(req:Request,res:Response)=>{
    const params=req.params;
const categoryId=parseId(params.categoryId);
const body=validate(UpdateCategorySchema,req.body);
const updatedCategory= await updateCategory(categoryId,req.user!.id,body);

res.json({
  message:"category updated successfully",
  data:updatedCategory,
});
};
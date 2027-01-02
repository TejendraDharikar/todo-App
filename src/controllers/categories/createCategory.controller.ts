import { Request,Response } from "express";
import { z } from "zod";
import { createCategory } from "../../prisma-models/category.model";
import { validate } from "../../lib/validate";


const CreateCategorySchema=z.object({
  title:z.string().min(1).max(191),
  description:z.string().max(191).optional(),
});

export type CreateCategoryInput=z.infer<typeof CreateCategorySchema>;

export async function createCategoryController(req:Request,res:Response){
const body = validate(CreateCategorySchema,req.body);

const createdCategory=await createCategory(req.user!.id,body);

res.json({
  data:createdCategory,
  message:"category created successfully!!!"
});
};
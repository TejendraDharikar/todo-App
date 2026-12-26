import { CreateCategoryInput } from "../controllers/categories/createCategory.controller";
import { UpdateCategoryInput } from "../controllers/categories/updateCategory.controller";
import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/httpError";

export async function getAllCategories(){
  const category=await prisma.categories.findMany();
  return category;
};

export async function getCategoryById(id:number){
const category = await prisma.categories.findUnique({
  where:{
    id
  }
});

if (!category){
  throw new HttpError(404,`category with id-${id} not found`);
}

return category;
};

export async function createCategory(data:CreateCategoryInput){
 const createdCategory=await prisma.categories.create({
    data:{
      title:data.title,
    description:data.description||null,
    },
  });

  return createdCategory;
};

export async function updateCategory(id:number,data:UpdateCategoryInput){

  const categoryFound= await getCategoryById(id);

  const updatedCategory=await prisma.categories.update({
    where:{
      id,
    },
    data:{
      title:data.title||categoryFound.title,
      description:data.description??categoryFound.description,
    }
  });
  return updatedCategory;
};

export async function deleteCategory(id:number){

  await getCategoryById(id);

  const deletedCategory=await prisma.categories.delete({
    where:{
      id,
    },
  });
  return deletedCategory;
};
import { CreateCategoryInput } from "../controllers/categories/createCategory.controller";
import { UpdateCategoryInput } from "../controllers/categories/updateCategory.controller";
import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/httpError";

export async function getAllCategories(userId:number){
  const category=await prisma.categories.findMany({
    where:{
      user_id:userId,
    },
  });
  return category;
};

// every lookup includes the owner, so another user's category looks like it does not exist
export async function getCategoryById(id:number,userId:number){
const category = await prisma.categories.findFirst({
  where:{
    id,
    user_id:userId,
  }
});

if (!category){
  throw new HttpError(404,`category with id-${id} not found`);
}

return category;
};

export async function createCategory(userId:number,data:CreateCategoryInput){
 const createdCategory=await prisma.categories.create({
    data:{
      title:data.title,
    description:data.description||null,
    user_id:userId,
    },
  });

  return createdCategory;
};

export async function updateCategory(id:number,userId:number,data:UpdateCategoryInput){

  const categoryFound= await getCategoryById(id,userId);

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

export async function deleteCategory(id:number,userId:number){

  await getCategoryById(id,userId);

  const deletedCategory=await prisma.categories.delete({
    where:{
      id,
    },
  });
  return deletedCategory;
};
import { TloginUserSchema } from "../controllers/users/loginUser.controller";
import { TSignUpUserSchema } from "../controllers/users/signUpUser.controller";
import { TUpdateUserSchema } from "../controllers/users/updateUser.controller";
import { comparePassword, hashPassword } from "../lib/hash";
import { HttpError } from "../lib/httpError";
import { prisma } from "../lib/prisma";

export async function createUser(body:TSignUpUserSchema){

  const userFound = await prisma.users.findFirst({
    where:{
      OR:[
        {name:body.name},
        {email:body.email}
    ],
    },
  });
  if(userFound){
    throw new HttpError(409,`user already exists`);
  };


  const createdUser=await prisma.users.create({
    data:{
      email:body.email,
      name:body.name,
      password:body.password,
      role:"user",
    },
  })
  return createdUser;
}

export async function loginUser(data:TloginUserSchema) {

  const dataFound =await prisma.users.findFirst({
    where:{
      name:data.name
    },
    omit:{
      password:false
    }
  })
if (!dataFound){
  throw new HttpError(401,`you are not registered! please register. `);
};

const {password,...user}=dataFound;

// accounts created with google have no password
if(!password){
  throw new HttpError(401,`this account uses google login`);
}

//check if password matches
const isPasswordCorrect=await comparePassword(password,data.password)

if(!isPasswordCorrect){
  throw new HttpError(401,`username or password incorrect !!`);
}

  return user; 
}

export async function getAllUsers(){
  const users=await prisma.users.findMany();
  return users;
}

export async function getUserById(id:number){
  
  const user=await prisma.users.findUnique({
    where:{id:id},
  });
  if(!user){
    throw new HttpError(404,`user with id ${id} not found`);
  }
  return user;
};

export async function getPasswordHash(id:number){
  const user=await prisma.users.findUnique({
    where:{id:id},
    select:{password:true},
  });
  return user?.password ?? null;
}

// sessionId is the session making the change, which stays logged in
export async function updateUser(id:number,sessionId:number,data:TUpdateUserSchema){
 const userFound= await getUserById(id);

const otherUser=await prisma.users.findFirst({
  where:{
    id:{not:id},
    OR:[
      {email:data.email || userFound.email},
      ...(data.name ? [{name:data.name}] : []),
    ],
  }
 });

 if (otherUser){
  throw new HttpError(409,`email or name already exists, use a different one`)
 };

 if(data.password){
  // accounts created with google have no password yet, so there is nothing to check
  const currentHash=await getPasswordHash(id);
  if(currentHash && !(await comparePassword(currentHash,data.currentPassword ?? ""))){
    throw new HttpError(403,`your current password is incorrect`);
  }
 }

  const updatedUser=await prisma.users.update({
    where:{
      id:id
    },
    data:{
      email:data.email || userFound.email,
      name:data.name || userFound.name,
      ...(data.password && {password:await hashPassword(data.password)}),
    },
  });

  if(data.password){
    // log out everywhere else, in case someone knew the old password
    await prisma.userSession.deleteMany({
      where:{user_id:id,id:{not:sessionId}},
    });
  }
  return updatedUser;
};

export async function deleteUser(id:number){
  
  await getUserById(id);

  const deletedUser=await prisma.users.delete({
    where:{
      id:id
    },
  });
  return deletedUser;
};

type TGoogleUserInput={
  googleId:string;
  email:string | undefined;
  name:string | undefined;
  avatar:string | undefined;
}

export async function findOrCreateGoogleUser(data:TGoogleUserInput){
  const userFound=await prisma.users.findUnique({
    where:{googleId:data.googleId},
  });
  if(userFound){
    return userFound;
  }

  if(!data.email){
    throw new HttpError(400,`no email found in the google account`);
  }

  // Sign-up does not verify emails, so linking to this account automatically would
  // let someone register another person's email first and then share their account.
  const emailFound=await prisma.users.findUnique({
    where:{email:data.email},
  });
  if(emailFound){
    throw new HttpError(409,`this email is already registered, please login with your password`);
  }

  // names are unique here but not at google
  const nameTaken=data.name
    ? await prisma.users.findUnique({where:{name:data.name}})
    : null;

  return prisma.users.create({
    data:{
      googleId:data.googleId,
      email:data.email,
      name:data.name && !nameTaken ? data.name : null,
      avatar:data.avatar || null,
      role:"user",
    },
  });
}

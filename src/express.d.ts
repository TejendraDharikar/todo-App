export{}
declare global {
  namespace Express {
    // passport already types req.user as Express.User, so extend that
    interface User {
      id:number;
      name:string|null;
      email:string;
      role:"super_admin"|"admin"|"user";
    }
  }
}

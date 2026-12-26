import { z } from "zod";
import { HttpError } from "./httpError";

export function validate<T extends z.ZodType>(schema:T, data:unknown):z.infer<T>{
  const parsed = schema.safeParse(data);
  if(!parsed.success){
    throw new HttpError(400,"invalid input data",parsed.error.issues);
  }
  return parsed.data;
}

const idSchema = z.coerce.number().int().positive();

export function parseId(value:unknown){
  return validate(idSchema,value);
}

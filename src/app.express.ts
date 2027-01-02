import './express.d.ts';
import express from "express";
import { todoRouters } from "./routers/todo.routers";
import { createCategoryRouter } from "./routers/category.router";
import { createUserRouter } from "./routers/user.router";
import cookieParser from 'cookie-parser';
import { authRouter } from './googleAuth/authRouter.js';
import { passportConfig } from './googleAuth/config.js';
import pageRoutes from './pages/pageRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';


export const app = express();
app.use(express.json());
app.use(cookieParser());


passportConfig(app);
authRouter(app);
todoRouters(app);
createCategoryRouter(app);
createUserRouter(app);
app.use(pageRoutes);

// these must stay last
app.use(notFoundHandler);
app.use(errorHandler);

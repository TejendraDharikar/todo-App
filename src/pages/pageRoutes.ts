import express, { Router,Response } from "express";
import path from "path";
import fs from 'fs';

const router =Router();
const pagesPath=path.join(process.cwd(),'src/pages');

function sendPage(res:Response,fileName:string){
  try{
    const content=fs.readFileSync(path.join(pagesPath,fileName));
    res.status(200).type('html').send(content);

  }catch{
    res.status(500).send('<h1>Error loading page</h1>');
  }
}

// css and browser javascript used by the pages
router.use('/assets',express.static(path.join(pagesPath,'assets')));

router.get('/',(req,res)=>sendPage(res,'index.html'));
router.get('/login',(req,res)=>sendPage(res,'login.html'));
router.get('/sign-up',(req,res)=>sendPage(res,'sign-up.html'));
router.get('/my-todos',(req,res)=>sendPage(res,'my-todos.html'));
router.get('/account',(req,res)=>sendPage(res,'account.html'));
router.get('/contact-us',(req,res)=>sendPage(res,'contact.html'));
router.get('/about-us',(req,res)=>sendPage(res,'about.html'));

export default router;

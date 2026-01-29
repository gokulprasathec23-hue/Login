const cors =require("cors");
const express =require("express");
const mongoose =require("mongoose");
const bcrypt =require("bcrypt");
const jwt =require("jsonwebtoken");
require('dotenv').config()

const PORT =process.env.PORT ||4000;

mongoose.connect(process.env.MONGO_URL)
.then(()=>{console.log("DB connected")})
const Form =mongoose.model("Form",{Fname:String,Lname:String,dob:Date,email:String,password:String},"form")

const{OAuth2Client}=require("google-auth-library")

const googleClient =new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const app =express();
app.use(cors());
app.use(express.json());


app.post("/login",async(req,res)=>{
    const {Fname,Lname,dob,email,password} =req.body;
     const exist =await Form.findOne({email});
       if(exist){
         return res.status(500).json({message:"User name already exists"});
      }
     const hasePassword =await bcrypt.hash(password,10);
    await Form.create({
        Fname,
        Lname,
        dob,
        email,
        password:hasePassword
    })
    res.json("User Data Added Successfully");
})

app.post("/log",async(req,res)=>{
    const {email,password} =req.body;
    const check =await Form.findOne({email});
    if(!check){
        return res.status(400).json({message:"user name not exist"})
    }
    const pass =await bcrypt.compare(password,check.password);
    if(!pass){
        return res.status(400).json({message:"Wrong Password"});
    }
    const token =jwt.sign(
    {id:check._id},
    "1234",
    {expiresIn:"1hr"}
    )
    res.json({token})
})
app.post("/auth/google",async(req,res)=>{
   try{
   const {id_token} =req.body;
   if(!id_token){
     return res.status(400).json({message:"No Google Token"})
   }
   //verify token
   const ticket = googleClient.verifyIdToken({
     idToken:id_token,
     audience:GOOGLE_CLIENT_ID
   })
   //extract user information from google token.
   const payload =(await ticket).getPayload();
   const Fname =payload.Fname;
   const Lname =payload.Lname;
   const dob =payload.dob;
   const email=payload.email;
   const password =payload.password;
   const googleId = payload.sub;

   //check user in DB
   let user =await Form.findOne({email})
   // if not exits user create new user in DB
   if(!user){
       user=await Form.create({
        Fname,
        Lname,
        dob,
        email,
        password:"",
        googleId:googleId
       })
   }
   //Issue JWT token
    const token =jwt.sign(
        {id:user._id},
        "1234",
        {expiresIn:"1h"}
    )
    res.json({token})
   }
 
   catch(err){
   res.status(400).json({message:"Google Login Failed"})
   }
});
app.listen(PORT,()=>{
    console.log("server is running on http://localhost:4000")
})
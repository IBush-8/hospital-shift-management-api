const mongoose = require("mongoose")
const User = require("../models/user")
const isAdmin = async(req,res,next)=>{

   const user = await User.findById(req.user.userId);
   if(user.role.toString() !=="admin") return res.status(403).json({message:"you are not Admin"})
   next();
} 
module.exports = isAdmin;
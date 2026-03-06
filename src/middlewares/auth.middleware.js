const jwt = require("jsonwebtoken");
const redis = require("../config/cache")

async function identifyUsermiddleware(req,res,next) {
    
      
    const token = req.cookies.token;

    if(!token){
      return  res.status(401).json({
            message:"user not found"
        })
    }

    // next time i will fix
    const istokenValid = await redis.get(token)

    if(istokenValid){
        res.status(401).json({
            message:"invalid token"
        })
    }

       let user= null;
       try {
            user = jwt.verify(token,process.env.JWT_SECRET);
       } catch (error) {
           res.status(401).json({
               message:"user unauthorized"
           })
       }

       req.user = user;
       next();
}

module.exports={
    identifyUsermiddleware
}
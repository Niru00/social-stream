const mongoose=require('mongoose');

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        unique:[true,"username already exists"],
        required:[true,"username is requires"]
    },
    email:{
        type:String,
        unique:[true,"email already exsits"],
        required:[true,"email is required"]
    },
    bio:String,
    profileImage:{
        type:String,
        default:"https://ik.imagekit.io/nipb/default-profile-pic.jpg"
    },
    password:{
        type:String,
        required:[true,"password is required"],
        select:false
    }
})  

const userModel=mongoose.model("users",userSchema);

module.exports=userModel;   
const mongoose = require("mongoose");

const postSchema= new mongoose.Schema({
    caption:{
        type:String,
        default:""
    },
    imgUrl:{
        type:String,
        required:[true,"img is required"]
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"without user post not possible"]
    }
},{
    timestamps:true
})  

const postModel = mongoose.model("posts",postSchema);

module.exports=postModel;
const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema({
    post :{
        type:mongoose.Schema.Types.ObjectId,
        ref:"posts",
        required:[true,"post required to like a post"]
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        require:[true,"user need to like a post"]
    }
},{
    timestamps:true
})

likeSchema.index({post:1,user:1},{unique:true})

const likeModel = mongoose.model("likes",likeSchema);

module.exports = likeModel;
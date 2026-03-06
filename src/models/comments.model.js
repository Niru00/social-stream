
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    comment:String,
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"user is required to make comment"]
    },
    post:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"posts",
        required:[true,"post is required for comment"]
    }
})

const commentModel = mongoose.model("comments",commentSchema);

module.exports = commentModel

const mongoose = require("mongoose");

const followSchema = new mongoose.Schema({
    follower:{
        type:mongoose.Schema.Types.ObjectId,
         ref:"users",
        required:true
    },
    following:{
      type:mongoose.Schema.Types.ObjectId,
       ref:"users",
        required:true
    },
    status:{
        type:String,
        default:"pending",
        enum:{
            values:["pending" , "accepted" ,"rejected"],
            message:"status can only be pending , accepted or rejected"
        }
    }
},{
    timestamps:true
})

followSchema.index({follower:1,following:1},{unique:true})

const followModel = mongoose.model("follows",followSchema);

module.exports = followModel ;
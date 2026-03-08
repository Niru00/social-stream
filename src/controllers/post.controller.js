
const ImageKit = require("@imagekit/nodejs");
const {toFile} = require("@imagekit/nodejs");
const postModel = require("../models/post.model");
const mongoose = require("mongoose");
const likeModel = require("../models/like.model");
const followModel = require("../models/follows.model");
const commentModel = require("../models/comments.model");

const client = new ImageKit({
  privateKey: process.env['IMAGEKIT_PRIVATE_KEY'],
});


async function createPostcontroller(req,res) {
    
    const file = await client.files.upload({
      file: await toFile(Buffer.from(req.file.buffer), 'file'),
      fileName: 'test',
      folder:"insta-clone-posts"
    });

       
    const posts = await postModel.create({
        caption:req.body.caption,
        imgUrl:file.url,
        user:req.user.id
    }) 
     
    res.status(201).json({
        message:"post created succesfully",
        posts:posts
    })

}


async function getPostcontroller(req,res) {
    
    const objectIdString = req.user.id;

  const objectId = new mongoose.Types.ObjectId(objectIdString); 

  const post = await postModel.find({"user":objectId});

  res.status(200).json({
    message:"posts fetched succesfully",
    posts:post
  })

}

async function getPostdetailscontroller(req,res) {

    const postId= req.params.postID;
    
    const post = await postModel.findById(postId);

    if(!post){
        return res.status(404).json({
            message:"post not found"
        })
    }

    const userValid = post.user.toString() === req.user.id ;
    
    if(!userValid){
        return res.status(403).json({
            message:"forbiden content"
        })
    }

   return res.status(200).json({
        post:post
    })
   
}

async function likePostcontroller(req,res) {
    
    const postId = req.params.postID

    const isAlreadylike = await likeModel.findOne({
          post:postId,
        user:req.user.id
    })

    if(isAlreadylike){
        return res.status(400).json({
            message:"post already liked"
        })
    }
  
    const like = await likeModel.create({
        post:postId,
        user:req.user.id
    })

    res.status(201).json({
        message:"post liked succesfully",
        like
    })


}

async function dislikePostcontroller(req,res) {
         const postId = req.params.postID

         const isAlreadylike = await likeModel.findOne({
          post:postId,
        user:req.user.id
    })

      if(!isAlreadylike){
        return res.status(400).json({
            message:"post is not  liked"
        })
    }
       
        const dislike = await likeModel.findOneAndDelete({
        post:postId,
        user:req.user.id
    })

         res.status(204).json({
        message:"post disliked succesfully",
        disliked:dislike
    })



}
async function getFeedController(req, res) {

  const user = req.user

  const posts = await postModel
    .find()
    .sort({ createdAt: -1 })
    .limit(10)
    .populate("user", "username profileImage")
    .lean()

  const enrichedPosts = await Promise.all(
    posts.map(async (post) => {

      const [isLiked, followEdge, likeCount, commentCount] = await Promise.all([
        likeModel.findOne({ user: user.id, post: post._id }),
        followModel.findOne({ follower: user.id, following: post.user._id }),
        likeModel.countDocuments({ post: post._id }),
        commentModel.countDocuments({ post: post._id })
      ])

      post.isLiked = Boolean(isLiked)
      post.followStatus = followEdge ? followEdge.status : null
      post.likes = likeCount
      post.comments = commentCount

      return post
    })
  )

  res.status(200).json({
    message: "posts fetched successfully.",
    posts: enrichedPosts
  })
}

async function getUserPostControlller(req,res) {
    const userId = req.params.userId

const posts = await postModel.find({"user":userId})

    res.status(200).json({
        posts:posts
    })
}



async function commentOnpostController(req,res) {
     const userId = req.user.id;
     const post = req.params.postID;
     const com = req.body.comment;

     const comment = await commentModel.create({
        comment:com,
        user:userId,
        post:post
     })

     res.status(201).json({
        message:"comment created succesfully",
        comment:comment
     })
}

async function commentFetchController(req,res) {
    const postID = req.params.postID;
    const ispostValid = await postModel.findById(postID);

    if(!ispostValid){
        return res.status(404).json({
            message:"post not found"
        })
    }

    const comments = await commentModel.find({post:postID}).populate("user","username profileImage");

    res.status(200).json({
        message:"comments fetched succesfully",
        comments:comments
    })
}

async function getEachpostwithdetails(req,res) {
    const postID = req.params.postID;
    const post = await postModel.findById(postID).lean().populate("user","username profileImage");

    const likes = await likeModel.countDocuments({post:postID});
    const comments = await commentModel.countDocuments({post:postID});
 
    const allComments = await commentModel.find({post:postID}).populate("user","username profileImage")

    if(!post){
        return res.status(404).json({
            message:"post not found"
        })
    }

    post.likes = likes;
    post.comments = comments;
    post.allComments = allComments;

    res.status(200).json({
        message:"post fetched succesfully",
        post:post,  
    })

}

async function deletePostController(req,res) {
    const postID = req.params.postID;
    const post = await postModel.findById(postID);

    if(!post){
        return res.status(404).json({
            message:"post not found"
        })
    }

    const userValid = post.user.toString() === req.user.id ;
    
    if(!userValid){ 
        return res.status(403).json({
            message:"forbiden content"
        })
    }

    await likeModel.deleteMany({post:postID});
    await commentModel.deleteMany({post:postID});

    await postModel.findByIdAndDelete(postID);

    res.status(200).json({
        message:"post deleted succesfully"
    })
}


module.exports={
    createPostcontroller,
    getPostcontroller,
    getPostdetailscontroller,
    likePostcontroller,
   getFeedController,
   dislikePostcontroller,
   getUserPostControlller,
   commentOnpostController,
   commentFetchController,
   getEachpostwithdetails,
    deletePostController
}
const ImageKit = require("@imagekit/nodejs");
const {toFile} = require("@imagekit/nodejs");  
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const bcryptjs = require("bcryptjs");
const postModel = require("../models/post.model");
const followModel = require("../models/follows.model");
const redis = require("../config/cache")



const client = new ImageKit({
  privateKey: process.env['IMAGEKIT_PRIVATE_KEY'],
});


  async function userRegistercontroller(req,res) {
    
     const {username , email ,bio ,profileImage , password} = req.body;

     const isuserExists = await userModel.findOne({
        $or:[
            {email},
            {username}
        ]
     })

     if(isuserExists){
        return res.status(409).json({
            message:"user already exists" +" "+ (isuserExists.email === email? "email already exists" :"username already exists")
        })
     }

     const hash =await bcryptjs.hash(password,10);

     const user = await userModel.create({
        username,email,bio,profileImage,password:hash
     })

     const token = jwt.sign(
        {id:user._id,
         username:user.username  
        },
        process.env.JWT_SECRET,
        {expiresIn:"1d"}
     )

     res.cookie("token",token);

     res.status(201).json({
        message:"user registered succesfully",
        username:username,
        email:email
     })
  }

  async function userloginContoller(req,res) {
    const {username,email,password}= req.body;

       const user=await userModel.findOne({
           $or:[
               {
                   username:username
               },
               {
                   email:email
               }
           ]
       }
       ).select("+password")

       if(!user){
        return res.status(404).json({
            message:"invalid credentilas"
        })
       }

       const ispasswordValid = await bcryptjs.compare(password,user.password);
       if(!ispasswordValid){
         return res.status(401).json({
            message:"invalid credentials"
         })
       }

       const token = jwt.sign(
        {id:user._id,
          username:user.username
        },
        process.env.JWT_SECRET,
        {expiresIn:"1d"}
       )

       res.cookie("token",token);

       res.status(201).json({
        message:"user logged in succesfully",
        username:username,
        email:email
       })
  }


 async function logoutController(req, res) {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(400).json({
        message: "No token found"
      });
    }

    res.clearCookie("token");

    // blacklist token for 24 hours
    await redis.set(
      `insta:blacklist:${token}`,
      "logout",
      "EX",
      60 * 60 * 24
    );

    res.status(200).json({
      message: "User logout successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Logout failed",
      error: error.message
    });
  }
}

  
   async function getMeController(req, res) {

  try {
    const userId = req.user.id;

    const user = await userModel
      .findById(userId)
      .select("-password")
      .lean();

    const postsCount = await postModel.countDocuments({ user: userId });

    const followersCount = await followModel.countDocuments({
      following:userId,
      status: "accepted",
    })

    const followingCount = await followModel.countDocuments({
      follower: userId,
      status: "accepted",
    });

    res.status(200).json({
      user: {
        ...user,
        postsCount,
        followersCount,
        followingCount,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to get profile" });
  }
}


async function getOtherUsercontroller(req,res) {
  const username = req.params.userID;

   const user = await userModel
      .findById(username)
      .lean();

    const postsCount = await postModel.countDocuments({ user: username });

    const followersCount = await followModel.countDocuments({
      following: username,
      status: "accepted",
    })

    const followingCount = await followModel.countDocuments({
      follower: username,
      status: "accepted",
    });

 const isfollowing = await followModel.exists({
  follower: req.user.id,
  following: username,
  status: "accepted"
})

const followReqStatus = await followModel.exists({
  follower: req.user.id,
  following: username,
  status: "pending"
})
  

    res.status(200).json({
      user: {
        ...user,
        postsCount,
        followersCount,
        followingCount,
        isfollowing: Boolean(isfollowing),
        followReqStatus: Boolean(followReqStatus)
      },
    });

  
}

async function updateUserProfile(req, res) {
  try {
    const userId = req.user.id;
    console.log(userId)
    const { username, bio } = req.body;

    const updateData = {};

    // 🔹 update username if provided
    if (username) {
      const isTaken = await userModel.findOne({ username });

      if (isTaken && isTaken._id.toString() !== userId) {
        return res.status(400).json({
          message: "Username already taken",
        });
      }

      updateData.username = username;
    }

    // 🔹 update bio if provided
    if (bio) {
      updateData.bio = bio;
    }

    // 🔹 upload profile image if file exists
    if (req.file) {
      const file = await client.files.upload({
        file: await toFile(req.file.buffer, req.file.originalname),
        fileName: `dp-${Date.now()}`,
        folder: "insta-clone-dp",
      });

      updateData.profileImage = file.url;
    }

    // 🔹 update user in DB
    const updatedUser = await userModel
      .findByIdAndUpdate(userId, updateData, { new: true })
      .select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });

  } catch (err) {
    res.status(500).json({
      message: "Failed to update profile",
    });
  }
}


  

  module.exports={
    userRegistercontroller,
    userloginContoller,
    logoutController,
    getMeController,
    getOtherUsercontroller,
    updateUserProfile
  }
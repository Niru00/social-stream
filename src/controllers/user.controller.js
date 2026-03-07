const followModel = require("../models/follows.model");
const userModel = require("../models/user.model");



async function followUsercontroller(req, res) {
  try {
    const meId = req.user.id; // from JWT
    const { username } = req.params;

    // find target user
    const targetUser = await userModel.findOne({ username });

    if (!targetUser) {
      return res.status(404).json({ message: "User not found to follow" });
    }

    if (meId === targetUser._id.toString()) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    // check existing follow edge
    const isAlreadyFollow = await followModel.findOne({
      follower: meId,
      following: targetUser._id,
    });

    if (isAlreadyFollow) {
      return res.status(200).json({
        message: "Follow request already sent or already following",
        status: isAlreadyFollow.status,
      });
    }

    const followDetails = await followModel.create({
      follower: meId,
      following: targetUser._id,
      status: "pending", // or auto accepted if public account
    });

    res.status(201).json({
      message: `Follow request sent to ${username}`,
      followDetails,
    });

  } catch (err) {
    res.status(500).json({ message: "Failed to follow user" });
  }
}

async function unfollowUsercontroller(req, res) {
  try {
    const meId = req.user.id;
    const { username } = req.params;

    const targetUser = await userModel.findOne({ username });

    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (meId === targetUser._id.toString()) {
      return res.status(400).json({ message: "You can't unfollow yourself" });
    }

    const isFollow = await followModel.findOne({
      follower: meId,
      following: targetUser._id,
      status: "accepted",
    });

    if (!isFollow) {
      return res.status(400).json({
        message: "You don't follow this user",
      });
    }

    await followModel.findOneAndDelete({
      follower: meId,
      following: targetUser._id,
    });

    res.status(200).json({
      message: `You unfollowed ${username}`,
    });

  } catch (err) {
    res.status(500).json({ message: "Failed to unfollow user" });
  }
}

async function acceptFollowreqController(req, res) {
  try {
    const meId = req.user.id;
    const username = req.params.username.trim();

    const pendingUser = await userModel.findOne({ username });

    if (!pendingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isReqValid = await followModel.findOneAndUpdate(
      {
        follower: pendingUser._id,
        following: meId,
        status: "pending"
      },
      { status: "accepted" },
      { new: true }
    );

    if (!isReqValid) {
      return res.status(404).json({ message: "No request found" });
    }

    res.status(200).json({
      message: `You accepted ${username}'s follow request`
    });

  } catch (err) {
    res.status(500).json({ message: "Failed to accept request" });
  }
}

async function rejectFollowController(req, res) {
  try {
    const meId = req.user.id;
    const { username } = req.params;

    const pendingUser = await userModel.findOne({ username });

    if (!pendingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isReqValid = await followModel.findOneAndDelete(
      {
        follower: pendingUser._id,
        following: meId,
        status: "pending",
      }
    );

    if (!isReqValid) {
      return res.status(404).json({ message: "No request found" });
    }

    res.status(200).json({
      message: `You rejected ${username}'s follow request`,
    });

  } catch (err) {
    res.status(500).json({ message: "Failed to reject request" });
  }
}


async function getFollowersController(req,res) {
    const username = req.params.userId;

    try {
         const followers = await followModel.find({
            following:username,
            status:"accepted"
        }).populate("follower","username profileImage")

           res.status(200).json({
    followers:followers
   })
    } catch (error) {
         res.status(500).json({
      message: "Failed to get followers",
    });
    }

  

}

async function getFollowingController(req,res) {
      const username = req.params.userId;

    try {
         const following = await followModel.find({
            follower:username,
            status:"accepted"
        }).populate("following","username profileImage")

           res.status(200).json({
    following:following
   })
    } catch (error) {
         res.status(500).json({
      message: "Failed to get following",
    });
    }
}


async function getUserinSearchController(req,res) {
  const { query } = req.query;

  if (!query) {
  return res.json([]);
}


 const users = await userModel.find({
  username: { $regex: query, $options: "i" }
});


   res.status(200).json({
    users:users
   })



}


async function getNotificationsController(req,res) {

    const userId = req.user.id;

    const notifications = await followModel.find({
        following:userId,
        status:"pending"
    }).populate("follower","username profileImage")

    res.status(200).json({  
        notifications:notifications
    })
}


module.exports= {
    followUsercontroller,
    unfollowUsercontroller,
    acceptFollowreqController,
    rejectFollowController,
    getFollowersController,
    getFollowingController,
    getUserinSearchController,
    getNotificationsController
}
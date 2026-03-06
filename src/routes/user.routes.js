const express = require("express");
const identifyUser = require("../middlewares/auth.middleware");
const userController = require("../controllers/user.controller");

const userRouter = express();

userRouter.post("/follow/:username",identifyUser.identifyUsermiddleware,userController.followUsercontroller);
userRouter.delete("/unfollow/:username",identifyUser.identifyUsermiddleware,userController.unfollowUsercontroller);
userRouter.patch("/follow/accept/:username", identifyUser.identifyUsermiddleware ,userController.acceptFollowreqController);
userRouter.delete("/follow/reject/:username", identifyUser.identifyUsermiddleware ,userController.rejectFollowController);
userRouter.get("/follower/:userId",identifyUser.identifyUsermiddleware,userController.getFollowersController);
userRouter.get("/following/:userId",identifyUser.identifyUsermiddleware,userController.getFollowingController);
userRouter.get("/search",identifyUser.identifyUsermiddleware,userController.getUserinSearchController);
userRouter.get("/notifications",identifyUser.identifyUsermiddleware,userController.getNotificationsController);


module.exports = userRouter;
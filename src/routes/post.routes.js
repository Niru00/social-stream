const express = require("express");
const postController = require("../controllers/post.controller");
const multer = require("multer");
const storage = multer.memoryStorage()
const upload = multer({ storage: storage })
const identifyUser = require("../middlewares/auth.middleware");

const postRouter = express.Router();

postRouter.post("/",upload.single("image"), identifyUser.identifyUsermiddleware ,postController.createPostcontroller);
postRouter.get("/",identifyUser.identifyUsermiddleware,postController.getPostcontroller);
postRouter.get("/details/:postID",identifyUser.identifyUsermiddleware,postController.getPostdetailscontroller);
postRouter.post("/like/:postID",identifyUser.identifyUsermiddleware,postController.likePostcontroller);
postRouter.post("/dislike/:postID",identifyUser.identifyUsermiddleware,postController.dislikePostcontroller);
postRouter.get("/feed", identifyUser.identifyUsermiddleware,postController.getFeedController);
postRouter.get("/:userId",identifyUser.identifyUsermiddleware,postController.getUserPostControlller);
postRouter.post("/comment/:postID",identifyUser.identifyUsermiddleware,postController.commentOnpostController);
postRouter.get("/comments/:postID",identifyUser.identifyUsermiddleware,postController.commentFetchController);
postRouter.get("/post/:postID",identifyUser.identifyUsermiddleware,postController.getEachpostwithdetails);
postRouter.delete("/:postID",identifyUser.identifyUsermiddleware,postController.deletePostController);  


module.exports = postRouter;
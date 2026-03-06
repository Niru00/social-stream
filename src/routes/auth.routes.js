const express = require("express");
const authController = require("../controllers/auth.controller");
const { identifyUsermiddleware } = require("../middlewares/auth.middleware");
const multer = require("multer");
const storage = multer.memoryStorage()
const upload = multer({ storage: storage })

const authRouter = express.Router();

/*/api/auth/register*/

authRouter.post("/register",authController.userRegistercontroller);
authRouter.post("/login",authController.userloginContoller);
authRouter.post("/logout",identifyUsermiddleware,authController.logoutController);
authRouter.get("/getme",identifyUsermiddleware,authController.getMeController);
authRouter.get("/:userID",identifyUsermiddleware,authController.getOtherUsercontroller);
authRouter.put("/update-profile",identifyUsermiddleware,upload.single("profileImage"),authController.updateUserProfile)

module.exports = authRouter;
const express = require("express");
const authRouter = require("./routes/auth.routes");
const postRouter = require("./routes/post.routes");
const userRouter = require("./routes/user.routes");
const cookie = require("cookie-parser");
const cors = require('cors');

const app= express();
app.use(express.json());
app.use(express.static("./public"));

    app.use(cors({
        origin:"http://localhost:5173",
        credentials:true
    }))
app.use(cookie());
app.use("/api/auth",authRouter);
app.use("/api/posts",postRouter);
app.use("/api/user",userRouter);



module.exports = app;
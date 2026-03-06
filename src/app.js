const express = require("express");
const authRouter = require("./routes/auth.routes");
const postRouter = require("./routes/post.routes");
const userRouter = require("./routes/user.routes");
const cookie = require("cookie-parser");
const cors = require('cors');
const path = require("path");   

const app= express();
app.use(express.json());



    app.use(cors({
        origin:"https://social-stream-etc5.onrender.com/",
        credentials:true
    }))
app.use(cookie());
app.use("/api/auth",authRouter);
app.use("/api/posts",postRouter);
app.use("/api/user",userRouter);


app.use(express.static(path.join(__dirname, "../public")));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "../public", "index.html"));
});

module.exports = app;
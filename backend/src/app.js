const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API running");
});

app.use("/auth", require("./routes/auth"));
app.use("/test", require("./routes/test"));
app.use("/posts", require("./routes/posts"));
app.use("/follow", require("./routes/follow"));
app.use("/feed", require("./routes/feed"));
app.use("/upload-url", require("./routes/upload"));
app.use("/users", require("./routes/users"));




module.exports = app;

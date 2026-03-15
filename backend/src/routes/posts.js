const express = require("express");
const auth = require("../middleware/auth");
const Post = require("../models/Post");

const router = express.Router();

// Create a post
router.post("/", auth, async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;

    const post = await Post.create({
      userId: req.user.id,
      imageUrl,
      caption,
    });

    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all posts
router.get("/", async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 });
  res.json(posts);
});

module.exports = router;

const express = require("express");
const auth = require("../middleware/auth");
const Follow = require("../models/Follow");
const Post = require("../models/Post");
const redis = require("../config/redis");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const cacheKey = `feed:${req.user.id}`;

    // 1. Check Redis cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    // 2. If not cached, build feed
    const follows = await Follow.find({
      followerId: req.user.id,
    });

    const followingIds = follows.map((f) => f.followingId);

    const posts = await Post.find({
      userId: { $in: followingIds },
    })
      .sort({ createdAt: -1 })
      .limit(20);

    // 3. Store in cache for 60 seconds
    await redis.set(cacheKey, JSON.stringify(posts), "EX", 60);

    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

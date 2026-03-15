const express = require("express");
const auth = require("../middleware/auth");
const Follow = require("../models/Follow");

const router = express.Router();

// Follow a user
router.post("/:id", auth, async (req, res) => {
  try {
    await Follow.create({
      followerId: req.user.id,
      followingId: req.params.id,
    });

    res.json({ message: "User followed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unfollow a user
router.delete("/:id", auth, async (req, res) => {
  try {
    await Follow.deleteOne({
      followerId: req.user.id,
      followingId: req.params.id,
    });

    res.json({ message: "User unfollowed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

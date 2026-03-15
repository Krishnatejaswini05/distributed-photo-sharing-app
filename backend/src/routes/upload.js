const express = require("express");
const auth = require("../middleware/auth");
const { getUploadUrl } = require("../services/s3");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const key = `posts/${Date.now()}.jpg`;
    const url = await getUploadUrl(key);

    res.json({
      uploadUrl: url,
      imageUrl: `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${key}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

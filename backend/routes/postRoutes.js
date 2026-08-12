const express = require("express");
const router = express.Router();
const {
  createPost,
  getFeed,
  getUserPosts,
  toggleLike,
  addComment,
  deletePost,
} = require("../controllers/postController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(protect);

router.get("/feed", getFeed);
router.get("/user/:userId", getUserPosts);
router.post("/", createPost);
router.post("/upload", upload.single("media"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  res.status(200).json({ success: true, data: { url: `/uploads/${req.file.filename}` } });
});
router.put("/:id/like", toggleLike);
router.post("/:id/comment", addComment);
router.delete("/:id", deletePost);

module.exports = router;

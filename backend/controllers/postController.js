const Post = require("../models/Post");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { emitToUser, emitToAll } = require("../socket");

// @desc    Create a new post
// @route   POST /api/posts
const createPost = async (req, res) => {
  try {
    const { text, media, visibility } = req.body;

    if (!text && !media) {
      return res.status(400).json({ success: false, message: "Post must have text or media" });
    }

    let post = await Post.create({
      user: req.user._id,
      text,
      media,
      visibility: visibility || "public",
    });

    post = await post.populate("user", "name avatar");

    const io = req.app.get("io");
    if (io && post.visibility === "public") {
      emitToAll(io, "post:new", post);
    }

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get news feed (own posts + friends' posts + public posts)
// @route   GET /api/posts/feed
const getFeed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const friendIds = user.friends;

    const posts = await Post.find({
      $or: [
        { user: req.user._id },
        { user: { $in: friendIds }, visibility: { $in: ["public", "friends"] } },
        { visibility: "public" },
      ],
    })
      .populate("user", "name avatar")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all posts by a specific user (respects visibility)
// @route   GET /api/posts/user/:userId
const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const isSelf = userId === req.user._id.toString();
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const isFriend = targetUser.friends.some((f) => f.toString() === req.user._id.toString());

    const visibilityFilter = isSelf
      ? {}
      : isFriend
      ? { visibility: { $in: ["public", "friends"] } }
      : { visibility: "public" };

    const posts = await Post.find({ user: userId, ...visibilityFilter })
      .populate("user", "name avatar")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Like or unlike a post (toggle)
// @route   PUT /api/posts/:id/like
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = post.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);

      if (post.user.toString() !== userId) {
        const notification = await Notification.create({
          recipient: post.user,
          sender: req.user._id,
          type: "like",
          post: post._id,
          message: `${req.user.name} liked your post`,
        });
        const io = req.app.get("io");
        if (io) emitToUser(io, post.user.toString(), "notification:new", notification);
      }
    }

    await post.save();
    const updated = await post.populate("user", "name avatar");

    const io = req.app.get("io");
    if (io) emitToAll(io, "post:updated", updated);

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comment
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: "Comment text is required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    post.comments.push({ user: req.user._id, text: text.trim() });
    await post.save();

    if (post.user.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: "comment",
        post: post._id,
        message: `${req.user.name} commented on your post`,
      });
      const io = req.app.get("io");
      if (io) emitToUser(io, post.user.toString(), "notification:new", notification);
    }

    const updated = await Post.findById(post._id)
      .populate("user", "name avatar")
      .populate("comments.user", "name avatar");

    const io = req.app.get("io");
    if (io) emitToAll(io, "post:updated", updated);

    res.status(201).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a post (owner only)
// @route   DELETE /api/posts/:id
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this post" });
    }
    await post.deleteOne();

    const io = req.app.get("io");
    if (io) emitToAll(io, "post:deleted", { postId: req.params.id });

    res.status(200).json({ success: true, message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createPost,
  getFeed,
  getUserPosts,
  toggleLike,
  addComment,
  deletePost,
};

const User = require("../models/User");

// @desc    Get a user's public profile (respects privacy settings)
// @route   GET /api/users/:id
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate("friends", "name avatar");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isSelf = req.user._id.toString() === user._id.toString();
    const isFriend = user.friends.some((f) => f._id.toString() === req.user._id.toString());

    if (user.privacy.profileVisibility === "private" && !isSelf) {
      return res.status(403).json({ success: false, message: "This profile is private" });
    }

    if (user.privacy.profileVisibility === "friends" && !isSelf && !isFriend) {
      return res
        .status(403)
        .json({ success: false, message: "Only friends can view this profile" });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update logged-in user's profile
// @route   PUT /api/users/me
const updateProfile = async (req, res) => {
  try {
    const allowedFields = ["name", "bio", "avatar", "coverPhoto", "privacy"];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Search users by name or email
// @route   GET /api/users/search?query=
const searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(200).json({ success: true, data: [] });
    }
    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
      _id: { $ne: req.user._id },
    }).select("name email avatar");

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getUserProfile, updateProfile, searchUsers };

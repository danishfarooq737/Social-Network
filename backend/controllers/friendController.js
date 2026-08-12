const FriendRequest = require("../models/FriendRequest");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { emitToUser } = require("../socket");

// @desc    Send a friend request
// @route   POST /api/friends/request/:userId
const sendFriendRequest = async (req, res) => {
  try {
    const recipientId = req.params.userId;
    const senderId = req.user._id.toString();

    if (recipientId === senderId) {
      return res.status(400).json({ success: false, message: "You cannot friend yourself" });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const alreadyFriends = recipient.friends.some((f) => f.toString() === senderId);
    if (alreadyFriends) {
      return res.status(400).json({ success: false, message: "You are already friends" });
    }

    const existing = await FriendRequest.findOne({
      $or: [
        { sender: senderId, recipient: recipientId },
        { sender: recipientId, recipient: senderId },
      ],
      status: "pending",
    });
    if (existing) {
      return res.status(400).json({ success: false, message: "A pending request already exists" });
    }

    const request = await FriendRequest.create({ sender: senderId, recipient: recipientId });

    const notification = await Notification.create({
      recipient: recipientId,
      sender: senderId,
      type: "friend_request",
      message: `${req.user.name} sent you a friend request`,
    });

    const io = req.app.get("io");
    if (io) emitToUser(io, recipientId, "notification:new", notification);

    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Respond to a friend request (accept/decline)
// @route   PUT /api/friends/respond/:requestId
const respondToFriendRequest = async (req, res) => {
  try {
    const { action } = req.body; // "accept" or "decline"
    const request = await FriendRequest.findById(req.params.requestId);

    if (!request) {
      return res.status(404).json({ success: false, message: "Friend request not found" });
    }
    if (request.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    if (request.status !== "pending") {
      return res.status(400).json({ success: false, message: "Request already resolved" });
    }

    if (action === "accept") {
      request.status = "accepted";
      await request.save();

      await User.findByIdAndUpdate(request.sender, { $addToSet: { friends: request.recipient } });
      await User.findByIdAndUpdate(request.recipient, { $addToSet: { friends: request.sender } });

      const notification = await Notification.create({
        recipient: request.sender,
        sender: request.recipient,
        type: "friend_accept",
        message: `${req.user.name} accepted your friend request`,
      });
      const io = req.app.get("io");
      if (io) emitToUser(io, request.sender.toString(), "notification:new", notification);
    } else {
      request.status = "declined";
      await request.save();
    }

    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get pending friend requests received by logged-in user
// @route   GET /api/friends/requests
const getPendingRequests = async (req, res) => {
  try {
    const requests = await FriendRequest.find({
      recipient: req.user._id,
      status: "pending",
    }).populate("sender", "name avatar");

    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged-in user's friends list
// @route   GET /api/friends
const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("friends", "name avatar bio");
    res.status(200).json({ success: true, data: user.friends });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove a friend
// @route   DELETE /api/friends/:userId
const removeFriend = async (req, res) => {
  try {
    const { userId } = req.params;
    await User.findByIdAndUpdate(req.user._id, { $pull: { friends: userId } });
    await User.findByIdAndUpdate(userId, { $pull: { friends: req.user._id } });
    res.status(200).json({ success: true, message: "Friend removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  sendFriendRequest,
  respondToFriendRequest,
  getPendingRequests,
  getFriends,
  removeFriend,
};

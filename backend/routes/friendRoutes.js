const express = require("express");
const router = express.Router();
const {
  sendFriendRequest,
  respondToFriendRequest,
  getPendingRequests,
  getFriends,
  removeFriend,
} = require("../controllers/friendController");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/", getFriends);
router.get("/requests", getPendingRequests);
router.post("/request/:userId", sendFriendRequest);
router.put("/respond/:requestId", respondToFriendRequest);
router.delete("/:userId", removeFriend);

module.exports = router;

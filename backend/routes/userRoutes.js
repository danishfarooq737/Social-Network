const express = require("express");
const router = express.Router();
const { getUserProfile, updateProfile, searchUsers } = require("../controllers/userController");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/search", searchUsers);
router.put("/me", updateProfile);
router.get("/:id", getUserProfile);

module.exports = router;

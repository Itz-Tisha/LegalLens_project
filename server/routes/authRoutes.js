const express = require("express");

const router = express.Router();

const {
    googleLogin,
    getMe,
    logout
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Google login
router.post("/google", googleLogin);

// Get current user
router.get("/me", protect, getMe);

// Logout
router.post("/logout", logout);

module.exports = router;
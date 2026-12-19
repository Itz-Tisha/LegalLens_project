
const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    getCategories,
    getCategoryDocuments
} = require("../controllers/categoryController");

// Get all folders
router.get("/", protect, getCategories);

// Get documents inside a folder
router.get("/:id/documents", protect, getCategoryDocuments);

module.exports = router;

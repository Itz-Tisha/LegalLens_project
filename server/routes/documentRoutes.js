
const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const {
    uploadDocument,
    getDocumentFile,
    summarizeDocumentController
} = require("../controllers/documentController");

// Upload and classify document
router.post(
    "/upload",
    protect,
    upload.single("document"),
    uploadDocument
);

// Open original document
router.get(
    "/:id/file",
    protect,
    getDocumentFile
);

// Generate AI summary
router.post(
    "/:id/summarize",
    protect,
    summarizeDocumentController
);

module.exports = router;

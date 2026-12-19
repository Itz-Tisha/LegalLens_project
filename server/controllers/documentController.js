
const mongoose = require("mongoose");

const Document = require("../models/Document");
const Category = require("../models/Category");

const extractText = require("../services/textExtractionService");
const classifyDocument = require("../services/aiClassificationService");
const getOrCreateCategory = require("../services/categoryService");
const storeDocument = require("../services/documentStorageService");
const summarizeDocument = require("../services/summarizationService");
const analyzeDocumentRisk = require("../services/riskAnalysisService");
const extractImportantDates = require("../services/dateExtractionService");

// RAG indexing service
const {
    indexDocument
} = require("../services/rag/documentChunkService");

const fs = require("fs/promises");
const path = require("path");


// ============================================
// UPLOAD AND CLASSIFY DOCUMENT
// ============================================

const uploadDocument = async (req, res) => {

    let storedPath;

    try {

        const file = req.file;
        const userId = req.user.id;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a document"
            });
        }

        // Step 1: Extract text
        const extractedText = await extractText(file);

        if (!extractedText.trim()) {
            return res.status(422).json({
                success: false,
                message: "No readable text found. OCR may be required."
            });
        }

        // Step 2: Get user's existing categories
        const existingCategories = await Category.find({
            userId
        }).select("name description");

        // Step 3: AI classification
        const classification = await classifyDocument(
            extractedText,
            existingCategories
        );

        if (!classification.isLegalDocument) {
            return res.status(422).json({
                success: false,
                message: "This does not appear to be a legal document.",
                classification
            });
        }

        // Step 3.1: Analyze document risks using Groq AI
        let riskAnalysis;

        try {

            const riskResult = await analyzeDocumentRisk(extractedText);

            console.log("RISK ANALYSIS RESULT:", riskResult);

            riskAnalysis = {
                status: riskResult.status,
                level: riskResult.level,
                findings: riskResult.findings,
                analyzedAt: new Date()
            };

            if (riskResult.status === "completed") {
                riskAnalysis.score = riskResult.score;
            }

        } catch (riskError) {

            console.error("Risk analysis failed:", riskError);

            riskAnalysis = {
                status: "failed",
                findings: []
            };
        }

        // Step 3.2: Extract important dates using Groq AI
        let dateExtraction;

        try {

            const dateResult = await extractImportantDates(extractedText);

            dateExtraction = {
                status: dateResult.status,
                dates: dateResult.dates,
                analyzedAt: new Date(),
                reason: dateResult.reason || ""
            };

            console.log("DATE EXTRACTION RESULT:", dateExtraction);

        } catch (dateError) {

            console.error("Date extraction failed:", dateError);

            dateExtraction = {
                status: "failed",
                dates: [],
                reason: "Unable to extract important dates."
            };
        }

        // Step 4: Handle low-confidence classification
        const needsReview = classification.confidence < 0.75;

        const finalCategoryName = needsReview
            ? "Needs Review"
            : classification.categoryName;

        const finalDescription = needsReview
            ? "Documents requiring manual category verification"
            : classification.description;

        // Step 5: Find or create category
        const category = await getOrCreateCategory(
            finalCategoryName,
            finalDescription,
            userId
        );

        // Step 6: Generate document ID
        const documentId = new mongoose.Types.ObjectId();

        // Step 7: Store actual file in category folder
        storedPath = await storeDocument(
            file,
            userId,
            category._id,
            documentId
        );

        // Step 8: Save document metadata in MongoDB
        const document = await Document.create({

            _id: documentId,

            title: path.parse(file.originalname).name,

            originalName: file.originalname,

            filePath: storedPath,

            mimeType: file.mimetype,

            fileSize: file.size,

            extractedText,

            documentType: classification.documentType,

            categoryId: category._id,

            userId,

            classificationConfidence: classification.confidence,

            classificationStatus: needsReview
                ? "needs_review"
                : "classified",

            riskAnalysis,

            dateExtraction

        });

        // ============================================
        // Step 9: RAG DOCUMENT INDEXING
        // ============================================

        let ragIndexing;

        try {

            console.log("\n========== RAG INDEXING STARTED ==========");
            console.log("Document ID:", document._id.toString());
            console.log("User ID:", userId.toString());

            const indexingResult = await indexDocument(
                document._id.toString(),
                userId.toString()
            );

            console.log("RAG INDEXING RESULT:", indexingResult);
            console.log("========== RAG INDEXING COMPLETED ==========\n");

            ragIndexing = {
                status: "completed",
                totalChunks: indexingResult.totalChunks,
                embeddingDimensions: indexingResult.embeddingDimensions,
                message: indexingResult.message
            };

        } catch (ragError) {

            console.error("\n========== RAG INDEXING FAILED ==========");
            console.error(ragError);
            console.error("=========================================\n");

            // Keep the uploaded document even if RAG indexing fails
            ragIndexing = {
                status: "failed",
                totalChunks: 0,
                message: "Document uploaded, but RAG indexing failed."
            };
        }

        // Step 10: Send response
        return res.status(201).json({

            success: true,

            message: "Document uploaded and classified successfully",

            document: {
                id: document._id,
                title: document.title,
                documentType: document.documentType,
                category: category.name,
                confidence: classification.confidence,
                classificationStatus: document.classificationStatus,
                riskAnalysis: document.riskAnalysis,
                dateExtraction: document.dateExtraction
            },

            ragIndexing

        });

    } catch (error) {

        // Remove stored file if upload/database operation fails
        if (storedPath) {

            const absolutePath = path.resolve(
                __dirname,
                "..",
                storedPath
            );

            await fs.unlink(absolutePath).catch(() => {});
        }

        console.error("Document upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Document upload failed"
        });

    }

};


// ============================================
// GET DOCUMENT FILE
// ============================================

const getDocumentFile = async (req, res) => {

    try {

        const { id } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID"
            });
        }

        const document = await Document.findOne({
            _id: id,
            userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found"
            });
        }

        const absolutePath = path.resolve(
            __dirname,
            "..",
            document.filePath
        );

        return res.sendFile(
            absolutePath,
            {
                headers: {
                    "Content-Type": document.mimeType,
                    "Content-Disposition":
                        `inline; filename="${path.basename(document.originalName)}"`
                }
            }
        );

    } catch (error) {

        console.error("Get document file error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to open document"
        });

    }

};


// ============================================
// SUMMARIZE DOCUMENT
// ============================================

const summarizeDocumentController = async (req, res) => {

    try {

        const { id } = req.params;
        const userId = req.user.id;

        // Validate document ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID"
            });
        }

        // Find document belonging to this user
        const document = await Document.findOne({
            _id: id,
            userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found"
            });
        }

        // Check extracted text
        if (
            !document.extractedText ||
            !document.extractedText.trim()
        ) {
            return res.status(422).json({
                success: false,
                message: "No extracted text available for summarization"
            });
        }

        // Send document text to Groq AI
        const summary = await summarizeDocument(
            document.extractedText
        );

        return res.status(200).json({
            success: true,
            message: "Document summarized successfully",
            summary
        });

    } catch (error) {

        console.error("Document summarization error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to summarize document"
        });

    }

};


module.exports = {
    uploadDocument,
    getDocumentFile,
    summarizeDocumentController
};

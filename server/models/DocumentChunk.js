
const mongoose = require("mongoose");

const documentChunkSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true
        },

        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true
        },

        chunkIndex: {
            type: Number,
            required: true
        },

        text: {
            type: String,
            required: true
        },

        embedding: {
            type: [Number],
            required: true
        },

        pageNumber: {
            type: Number,
            default: null
        },

        sourceClause: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true,
        collection: "document_chunks"
    }
);

// Prevent duplicate chunk positions within the same document.
documentChunkSchema.index(
    { userId: 1, documentId: 1, chunkIndex: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "DocumentChunk",
    documentChunkSchema
);

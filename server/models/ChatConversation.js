
const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema(
    {
        role: {
            type: String,
            enum: ["user", "assistant"],
            required: true
        },

        content: {
            type: String,
            required: true
        },

        sources: {
            type: [
                {
                    chunkIndex: Number,
                    text: String,
                    score: Number,
                    pageNumber: Number
                }
            ],
            default: []
        },

        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    { _id: true }
);

const chatConversationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true
        },

        messages: {
            type: [chatMessageSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// One conversation per user per document
chatConversationSchema.index(
    { userId: 1, documentId: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "ChatConversation",
    chatConversationSchema
);

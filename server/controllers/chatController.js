
const Document = require("../models/Document");
const ChatConversation = require("../models/ChatConversation");

const {
    runRagGraph
} = require("../services/rag/ragGraph");

// POST /documents/:id/chat
const chatWithDocument = async (req, res) => {
    try {
        const { id: documentId } = req.params;
        const { question } = req.body;

        if (!question || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Question is required"
            });
        }

        const userId = req.user.id;

        // Find document belonging to authenticated user
        const document = await Document.findOne({
            _id: documentId,
            userId: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found or access denied"
            });
        }

        // Generate RAG answer
        const result = await runRagGraph({
            question: question.trim(),
            documentId: document._id.toString(),
            userId: userId.toString()
        });

        // Save question and answer
        await ChatConversation.findOneAndUpdate(
            {
                userId: userId,
                documentId: document._id
            },
            {
                $push: {
                    messages: {
                        $each: [
                            {
                                role: "user",
                                content: question.trim()
                            },
                            {
                                role: "assistant",
                                content: result.answer,
                                sources: result.sources || []
                            }
                        ]
                    }
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            success: true,
            document: {
                id: document._id,
                title: document.title
            },
            answer: result.answer,
            sources: result.sources || []
        });

    } catch (error) {
        console.error("Document Chat Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate answer"
        });
    }
};


// GET /documents/:id/chat/history
const getChatHistory = async (req, res) => {
    try {
        const { id: documentId } = req.params;
        const userId = req.user.id;

        const document = await Document.findOne({
            _id: documentId,
            userId: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found or access denied"
            });
        }

        const conversation = await ChatConversation.findOne({
            userId: userId,
            documentId: document._id
        });

        return res.status(200).json({
            success: true,
            messages: conversation?.messages || []
        });

    } catch (error) {
        console.error("Chat History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch chat history"
        });
    }
};


// DELETE /documents/:id/chat/history
const clearChatHistory = async (req, res) => {
    try {
        const { id: documentId } = req.params;
        const userId = req.user.id;

        const document = await Document.findOne({
            _id: documentId,
            userId: userId
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found or access denied"
            });
        }

        await ChatConversation.findOneAndDelete({
            userId: userId,
            documentId: document._id
        });

        return res.status(200).json({
            success: true,
            message: "Chat history cleared successfully"
        });

    } catch (error) {
        console.error("Clear Chat History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to clear chat history"
        });
    }
};


module.exports = {
    chatWithDocument,
    getChatHistory,
    clearChatHistory
};

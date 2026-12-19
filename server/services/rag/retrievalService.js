
const mongoose = require("mongoose");
const DocumentChunk = require("../../models/DocumentChunk");
const { generateEmbedding } = require("./embeddingService");

const retrieveRelevantChunks = async ({
    question,
    documentId,
    userId,
    limit = 5
}) => {
    try {
        // Step 1: Validate input
        if (!question || !question.trim()) {
            throw new Error("Question is required");
        }

        if (
            !mongoose.Types.ObjectId.isValid(documentId) ||
            !mongoose.Types.ObjectId.isValid(userId)
        ) {
            throw new Error("Invalid document ID or user ID");
        }

        const documentObjectId =
            new mongoose.Types.ObjectId(documentId);

        const userObjectId =
            new mongoose.Types.ObjectId(userId);

        console.log("\n========== RAG RETRIEVAL DEBUG ==========");
        console.log("Question:", question);
        console.log("Document ID:", documentObjectId.toString());
        console.log("User ID:", userObjectId.toString());
        console.log("Vector Index:", process.env.RAG_VECTOR_INDEX);

        // Step 2: Check whether chunks exist
        const storedChunkCount = await DocumentChunk.countDocuments({
            documentId: documentObjectId,
            userId: userObjectId
        });

        console.log("Stored Chunks:", storedChunkCount);

        if (storedChunkCount === 0) {
            console.log("No chunks found for this document.");
            console.log("========================================\n");
            return [];
        }

        // Step 3: Generate query embedding
        const queryEmbedding = await generateEmbedding(question);

        console.log("Query Embedding Dimensions:", queryEmbedding.length);

        if (queryEmbedding.length !== 1024) {
            throw new Error(
                `Embedding dimension mismatch. Expected 1024, received ${queryEmbedding.length}`
            );
        }

        // Step 4: MongoDB Atlas Vector Search
        const results = await DocumentChunk.aggregate([
            {
                $vectorSearch: {
                    index: process.env.RAG_VECTOR_INDEX,
                    path: "embedding",
                    queryVector: queryEmbedding,
                    numCandidates: 100,
                    limit: limit,
                    filter: {
                        userId: {
                            $eq: userObjectId
                        },
                        documentId: {
                            $eq: documentObjectId
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    text: 1,
                    documentId: 1,
                    userId: 1,
                    chunkIndex: 1,
                    pageNumber: 1,
                    sourceClause: 1,
                    score: {
                        $meta: "vectorSearchScore"
                    }
                }
            }
        ]);

        console.log("Retrieved Chunks:", results.length);

        results.forEach((chunk, index) => {
            console.log(`Chunk ${index + 1}:`, {
                chunkIndex: chunk.chunkIndex,
                score: chunk.score,
                textPreview: chunk.text?.substring(0, 150)
            });
        });

        console.log("========================================\n");

        return results;

    } catch (error) {
        console.error("RAG Retrieval Error:", error);
        throw error;
    }
};

module.exports = {
    retrieveRelevantChunks
};

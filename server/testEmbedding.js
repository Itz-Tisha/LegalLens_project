require("dotenv").config();

const { generateEmbedding } = require("./services/rag/embeddingService");

const testEmbedding = async () => {
    try {
        const vector = await generateEmbedding(
            "This is a rental agreement between a landlord and tenant."
        );

        console.log("Embedding generated successfully!");
        console.log("Vector dimensions:", vector.length);
        console.log("First five values:", vector.slice(0, 5));

    } catch (error) {
        console.error("Embedding test failed:", error.message);
    }
};

testEmbedding();
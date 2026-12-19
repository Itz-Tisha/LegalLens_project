
let embeddings = null;

const getEmbeddings = async () => {
    if (!process.env.VOYAGE_API_KEY) {
        throw new Error("VOYAGE_API_KEY is missing from .env");
    }

    if (!embeddings) {
        const { VoyageEmbeddings } = await import("@langchain/mongodb");

        embeddings = new VoyageEmbeddings({
            apiKey: process.env.VOYAGE_API_KEY,
            model: process.env.RAG_EMBEDDING_MODEL || "voyage-4"
        });
    }

    return embeddings;
};

const generateEmbedding = async (text) => {
    if (!text || !text.trim()) {
        throw new Error("Text cannot be empty");
    }

    const model = await getEmbeddings();
    return await model.embedQuery(text);
};

module.exports = {
    getEmbeddings,
    generateEmbedding
};

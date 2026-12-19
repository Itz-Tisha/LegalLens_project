
const Document = require("../../models/Document");
const DocumentChunk = require("../../models/DocumentChunk");
const { getEmbeddings } = require("./embeddingService");

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 150;
const EMBEDDING_BATCH_SIZE = 50;

const splitDocumentText = async (text) => {
    const { RecursiveCharacterTextSplitter } =
        await import("@langchain/textsplitters");

    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: CHUNK_SIZE,
        chunkOverlap: CHUNK_OVERLAP,
        separators: ["\n\n", "\n", ". ", " ", ""]
    });

    return await splitter.splitText(text);
};

const generateEmbeddingsInBatches = async (chunks) => {
    const embeddingModel = await getEmbeddings();

    const allEmbeddings = [];

    for (
        let i = 0;
        i < chunks.length;
        i += EMBEDDING_BATCH_SIZE
    ) {
        const batch = chunks.slice(
            i,
            i + EMBEDDING_BATCH_SIZE
        );

        const batchEmbeddings =
            await embeddingModel.embedDocuments(batch);

        allEmbeddings.push(...batchEmbeddings);
    }

    return allEmbeddings;
};

const indexDocument = async (documentId, userId) => {

    // 1. Find document and verify ownership
    const document = await Document.findOne({
        _id: documentId,
        userId: userId
    });

    if (!document) {
        throw new Error("Document not found or access denied");
    }

    // 2. Validate extracted text
    if (
        !document.extractedText ||
        !document.extractedText.trim()
    ) {
        throw new Error("Document has no extracted text");
    }

    // 3. Split document into chunks
    const chunks = await splitDocumentText(
        document.extractedText
    );

    if (!chunks.length) {
        throw new Error("No chunks generated from document");
    }

    console.log(`Generated ${chunks.length} chunks`);

    // 4. Generate embeddings
    const embeddings = await generateEmbeddingsInBatches(chunks);

    if (embeddings.length !== chunks.length) {
        throw new Error("Embedding count does not match chunk count");
    }

    // 5. Prepare MongoDB records
    const chunkDocuments = chunks.map((chunk, index) => {

        if (embeddings[index].length !== 1024) {
            throw new Error(
                `Invalid embedding dimension at chunk ${index}`
            );
        }

        return {
            userId: document.userId,
            documentId: document._id,
            chunkIndex: index,
            text: chunk,
            embedding: embeddings[index],
            pageNumber: null,
            sourceClause: null
        };
    });

    // 6. Replace previously indexed chunks
    await DocumentChunk.deleteMany({
        userId: document.userId,
        documentId: document._id
    });

    // 7. Save new chunks
    await DocumentChunk.insertMany(chunkDocuments);

    return {
        documentId: document._id,
        totalChunks: chunks.length,
        embeddingDimensions: embeddings[0].length,
        message: "Document indexed successfully"
    };
};

module.exports = {
    indexDocument,
    splitDocumentText
};

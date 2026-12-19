
require("dotenv").config();

const DocumentChunk = require("./models/DocumentChunk");

console.log("DocumentChunk model loaded successfully!");

console.log(
    "Collection name:",
    DocumentChunk.collection.collectionName
);

console.log(
    "Schema fields:",
    Object.keys(DocumentChunk.schema.paths)
);

const fs = require("fs/promises");
const path = require("path");

const storeDocument = async (
    file,
    userId,
    categoryId,
    documentId
) => {

    const extension = file.mimetype === "application/pdf"
        ? ".pdf"
        : ".docx";

    const folderPath = path.join(
        __dirname,
        "..",
        "uploads",
        String(userId),
        String(categoryId)
    );

    await fs.mkdir(folderPath, {
        recursive: true
    });

    const fileName = `${documentId}${extension}`;

    const filePath = path.join(folderPath, fileName);

    await fs.writeFile(filePath, file.buffer);

    return path.relative(
        path.join(__dirname, ".."),
        filePath
    );

};

module.exports = storeDocument;
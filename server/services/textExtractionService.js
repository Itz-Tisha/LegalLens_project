const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const extractText = async (file) => {

    if (file.mimetype === "application/pdf") {

        const result = await pdfParse(file.buffer);

        return result.text;

    }

    if (
        file.mimetype ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {

        const result = await mammoth.extractRawText({
            buffer: file.buffer
        });

        return result.value;

    }

    throw new Error("Unsupported document format");

};

module.exports = extractText;
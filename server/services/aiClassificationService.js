const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const classifyDocument = async (text, existingCategories) => {

    const response = await groq.chat.completions.create({

        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",

        messages: [
            {
                role: "system",

                content: `
You are an AI legal document classification assistant.

Analyze the supplied document and identify its category.

Examples of categories:
- Rental Agreement
- Employment Contract
- Property Documents
- Sale Deed
- Non Disclosure Agreement
- Court Documents
- Loan Agreement
- Insurance Documents

Rules:
1. Understand the actual document content.
2. Do not classify only using the filename.
3. Prefer an existing category when it describes the same type of document.
4. If no existing category fits, suggest a new category.
5. Use a short, meaningful category name.
6. Do not invent facts.
7. If the document is not a legal or legal-related document,
   set isLegalDocument to false.
8. Return confidence between 0 and 1.
                `
            },

            {
                role: "user",

                content: `
Existing categories:

${JSON.stringify(existingCategories)}

Document content:

${text.slice(0, 20000)}

Classify this document.
                `
            }
        ],

        response_format: {
            type: "json_schema",

            json_schema: {
                name: "document_classification",
                strict: true,

                schema: {
                    type: "object",

                    properties: {

                        isLegalDocument: {
                            type: "boolean"
                        },

                        categoryName: {
                            type: "string"
                        },

                        description: {
                            type: "string"
                        },

                        documentType: {
                            type: "string"
                        },

                        confidence: {
                            type: "number"
                        }

                    },

                    required: [
                        "isLegalDocument",
                        "categoryName",
                        "description",
                        "documentType",
                        "confidence"
                    ],

                    additionalProperties: false
                }
            }
        }

    });

    const result = JSON.parse(
        response.choices[0].message.content
    );

    if (
        !result ||
        typeof result.isLegalDocument !== "boolean" ||
        !Number.isFinite(result.confidence) ||
        result.confidence < 0 ||
        result.confidence > 1
    ) {
        throw new Error("Invalid AI classification result");
    }

    return result;

};

module.exports = classifyDocument;
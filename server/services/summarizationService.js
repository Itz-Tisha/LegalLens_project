
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const summarizeDocument = async (text) => {

    if (!text || !text.trim()) {
        throw new Error("Document text is empty");
    }

    const response = await groq.chat.completions.create({

        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",

        messages: [
            {
                role: "system",

                content: `
You are an AI legal document summarization assistant.

Your task is to summarize legal documents in simple and understandable language.

Analyze the document and provide the following sections:

1. Document Overview:
   Explain what the document is about.

2. Parties Involved:
   Identify the people or organizations involved.

3. Key Terms and Conditions:
   Explain the important clauses and obligations.

4. Financial Details:
   Identify payments, amounts, penalties, deposits, and fees.

5. Important Dates:
   Identify start dates, end dates, deadlines, and renewal dates.

6. Potential Risks:
   Highlight clauses or conditions that may require attention.

Rules:
- Use simple, clear language.
- Include only information found in the document.
- Do not invent missing information.
- If information is unavailable, write "Not specified".
- Do not treat assumptions as facts.
- Do not claim to provide professional legal advice.
- Mention important clause details where possible.
                `
            },
            {
                role: "user",

                content: `
Summarize the following legal document:

${text.slice(0, 30000)}
                `
            }
        ]

    });

    const summary = response.choices[0].message.content;

    if (!summary || !summary.trim()) {
        throw new Error("AI failed to generate summary");
    }

    return summary.trim();
};

module.exports = summarizeDocument;

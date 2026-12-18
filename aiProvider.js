
const OpenAI = require("openai");

let client;

function getAIClient() {
    if (client) return client;

    if (!process.env.AI_API_KEY ||
        process.env.AI_API_KEY === "PASTE_YOUR_GROQ_API_KEY_HERE") {
        throw new Error("Groq API key is missing. Check your .env file.");
    }

    client = new OpenAI({
        apiKey: process.env.AI_API_KEY,
        baseURL: process.env.AI_BASE_URL || "https://api.groq.com/openai/v1"
    });

    return client;
}

async function generateAIResponse(messages, options = {}) {
    const ai = getAIClient();

    const response = await ai.chat.completions.create({
        model: process.env.AI_MODEL || "openai/gpt-oss-20b",
        messages,
        temperature: options.temperature ?? 0.2,
        max_tokens: options.maxTokens ?? 2500
    });

    return response.choices[0]?.message?.content || "";
}

module.exports = {
    getAIClient,
    generateAIResponse
};

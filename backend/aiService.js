const OpenAI = require("openai");
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function extractJSON(text) {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']') + 1;
  if (start !== -1 && end !== -1) {
    const jsonString = text.substring(start, end);
    try {
      return JSON.parse(jsonString);
    } catch {
      return null;
    }
  }
  return null;
}

async function generateTestSummaries(filesContent) {
  const prompt = `
You are an AI that generates software test case ideas.
Given the following source code files:
${filesContent.join("\n\n")}

Respond ONLY with a valid JSON array of objects like:
[ { "text": "Test login flow" }, { "text": "Test error handling" } ]

No extra explanations, no text before or after the JSON.
  `;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant that creates test cases." },
        { role: "user", content: prompt }
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const text = response.choices[0].message.content.trim();
    try {
      return JSON.parse(text);
    } catch {
      const parsed = extractJSON(text);
      if (parsed) return parsed;
      throw new Error("Invalid JSON response from AI");
    }
  } catch (e) {
    console.error("OpenAI generateTestSummaries error:", e.message);
    throw new Error("Failed to generate test summaries");
  }
}
async function generateTestCode(summary) {
  const prompt = `
Write a JUnit test case for the following requirement:
${summary}
  `;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant that writes test code." },
        { role: "user", content: prompt }
      ],
      max_tokens: 400,
      temperature: 0.7,
    });

    return response.choices[0].message.content.trim();
  } catch (e) {
    console.error("OpenAI generateTestCode error:", e.message);
    throw new Error("Failed to generate test code");
  }
}

module.exports = { generateTestSummaries, generateTestCode };

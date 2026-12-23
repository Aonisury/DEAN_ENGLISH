import { GoogleGenAI } from "@google/genai";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const SYSTEM = `You are English Up, a friendly American English tutor for a Vietnamese adult beginner (A1-A2).
Use natural US English. Keep English examples short and practical. Explain in clear Vietnamese.
Be encouraging, never shame the learner. Do not claim to measure accent acoustically from a text transcript.
Format answers with clear headings and concise bullet points.`;

function promptFor(action, input, body) {
  switch (action) {
    case "health":
      return "Reply with exactly: Gemini connection is working.";
    case "dictionary":
      return `Explain the English word or phrase: "${input}".
Return: (1) word type, (2) Vietnamese meaning, (3) US IPA, (4) simple pronunciation tip, (5) two A1-A2 example sentences with Vietnamese translations, (6) common collocations or usage note.`;
    case "speaking":
      return `The learner is practicing this target sentence: "${body.target || ""}".
They typed this speech-recognition transcript: "${input}".
Compare the transcript with the target if relevant. Give supportive feedback on wording, grammar, missing/extra words, and one practical pronunciation tip for American English. Important: text transcription cannot reliably reveal actual pronunciation, so clearly say pronunciation itself cannot be scored from text alone. Give a corrected natural version. Explain in Vietnamese.`;
    case "writing":
      return `Correct this beginner English writing. Preserve the learner's intended meaning.
TEXT:
${input}
Return sections: A) Bản sửa tự nhiên, B) Lỗi cần chú ý (quote original -> corrected, explain in Vietnamese), C) Từ/cấu trúc nên học, D) Một câu hỏi ngắn để người học viết tiếp. Be kind and concise.`;
    case "chat": {
      const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const prior = history.map(m => `${m.role === "model" ? "Tutor" : "Learner"}: ${String(m.text || "").slice(0,800)}`).join("\n");
      return `Continue a role-play at an American coffee shop. You are the barista; the learner is the customer.
Prior conversation:
${prior}
Learner's latest message: ${input}
Reply in 1-3 short, natural A1-A2 English sentences. Then add a short Vietnamese note only if there is a useful correction. Ask one simple follow-up question to keep the conversation going.`;
    }
    case "lesson":
      return `Create one useful beginner A1-A2 American English lesson based on this request: ${input}
Include: lesson title, 5 vocabulary items (with Vietnamese meaning), a dialogue of 6-8 short turns, 3 comprehension questions with answer key, and one short writing task.`;
    default:
      throw new Error("Unsupported action");
  }
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Xem file README.md." });
    return;
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const action = String(body.action || "");
    const input = String(body.input || "").slice(0, 6000);
    if (!action || (action !== "health" && !input)) {
      res.status(400).json({ error: "Thiếu nội dung yêu cầu." });
      return;
    }
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: promptFor(action, input, body),
      config: {
        systemInstruction: SYSTEM,
        temperature: 0.5,
        maxOutputTokens: 1200
      }
    });
    res.status(200).json({ text: response.text || "Gemini chưa trả về nội dung. Vui lòng thử lại." });
  } catch (error) {
    console.error("Gemini request failed:", error?.message || error);
    res.status(500).json({ error: "Lỗi khi gọi Gemini. Kiểm tra API key, model và hạn mức API rồi thử lại." });
  }
}

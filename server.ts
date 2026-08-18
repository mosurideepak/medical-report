import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Lazy initialize Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the environment.");
  }
  return new GoogleGenAI({ apiKey });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Grounded Medical RAG Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { question, context, history } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required." });
    }

    if (!context || context.trim() === "" || context === "NO_RELEVANT_CONTEXT_FOUND") {
      return res.json({
        answer: "I could not find that information in the uploaded medical report. Please ensure your query relates to the tests and findings documented in your report.",
        grounded: false
      });
    }

    const ai = getGeminiClient();

    let historyContext = "";
    if (Array.isArray(history) && history.length > 0) {
      const recent = history.slice(-3);
      historyContext = recent
        .map((h: { question: string; answer: string }) => `User: ${h.question}\nAssistant: ${h.answer}`)
        .join("\n\n");
    }

    const prompt = `=== MEDICAL REPORT RETRIEVED CONTEXT ===
${context}

=== PREVIOUS CONVERSATION CONTEXT ===
${historyContext || "None"}

=== USER QUESTION ===
${question}

=== INSTRUCTIONS ===
1. Answer the user's question using ONLY the factual medical findings in the RETRIEVED CONTEXT above.
2. If the answer is NOT mentioned or cannot be concluded from the context, state clearly: "I could not find that information in the uploaded medical report."
3. Do NOT invent missing lab values, normal ranges, or clinical conditions.
4. If abnormal values are present in the report, summarize them clearly with their reference ranges.
5. Format with readable paragraphs or bullet points.`;

    const systemInstruction = `You are a specialized Medical Report Assistant.
Your sole responsibility is to answer user questions strictly based on the provided excerpts from their uploaded medical report.
Never diagnose illnesses, recommend unlisted medications, or speculate beyond the exact text provided in the prompt.
If the information is not in the text, you MUST reply: "I could not find that information in the uploaded medical report."`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.1,
        maxOutputTokens: 1000,
      }
    });

    const text = response.text || "I could not find that information in the uploaded medical report.";
    return res.json({
      answer: text.trim(),
      grounded: true
    });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({
      error: error.message || "Failed to generate answer from Gemini API."
    });
  }
});

// Vite middleware / Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Medical Report Chatbot server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

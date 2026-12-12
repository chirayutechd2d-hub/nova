require("dotenv").config();

const express = require("express");
const Groq = require("groq-sdk");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.GROQ_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY is not configured on the server." });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Please send at least one message." });
  }

  const safeMessages = messages.slice(-20).map((message) => {
    const role = message?.role === "assistant" ? "assistant" : "user";
    return {
      role,
      content: String(message?.content || "").slice(0, 12000)
    };
  }).filter((message) => message.content.trim());

  if (!safeMessages.length) {
    return res.status(400).json({ error: "Your message is empty." });
  }

  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: "You are a helpful, friendly AI assistant. Give clear, useful answers. Format code in Markdown code blocks." },
        ...safeMessages
      ],
      temperature: 0.7,
      max_tokens: 2048
    });

    res.json({
      reply: completion.choices?.[0]?.message?.content || "I couldn't generate a response.",
      model: MODEL
    });
  } catch (error) {
    console.error("Groq API error:", error.message);
    const status = error.status === 401 ? 401 : 502;
    res.status(status).json({
      error: status === 401
        ? "Groq rejected the API key. Check the server's GROQ_API_KEY."
        : "The AI service couldn't respond. Please try again in a moment."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Chatbot running at http://localhost:${PORT}`);
});
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ path: [".env.local", ".env"] });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", game: "Spicy Truth or Dare 18+" });
  });

  // AI Card Pack Generator Endpoint using Gemini API
  app.post("/api/generate-cards", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "Gemini API key is not configured." });
      }

      const { theme = "Couples Romantic Night", spicyLevel = 2, count = 10 } = req.body;

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `Generate an adult (18+ consensual, safe, fun) Truth or Dare card pack.
Theme: "${theme}"
Spicy Level: ${spicyLevel} (1=Flirty Warmup, 2=Hot & Spicy, 3=Wild & Uncensored)
Generate exactly ${count} Truth questions and ${count} Dare tasks.
Return strictly valid JSON with no markdown block wrappers matching this structure:
{
  "truths": [
    {"en": "English question", "fr": "French question"}
  ],
  "dares": [
    {"en": "English task", "fr": "French task"}
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.8,
        },
      });

      const responseText = response.text || "{}";
      const data = JSON.parse(responseText);

      return res.json({ success: true, data });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate AI card pack";
      console.error("AI Generation Error:", errorMessage);
      return res.status(500).json({ error: errorMessage });
    }
  });

  // Vite development middleware vs production static serving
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config({ path: [".env.local", ".env"] });
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json({ limit: "5mb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", game: "Spicy Truth or Dare 18+" });
  });
  app.post("/api/generate-cards", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "Gemini API key is not configured." });
      }
      const { theme = "Couples Romantic Night", spicyLevel = 2, count = 10 } = req.body;
      const ai = new import_genai.GoogleGenAI({ apiKey });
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
          temperature: 0.8
        }
      });
      const responseText = response.text || "{}";
      const data = JSON.parse(responseText);
      return res.json({ success: true, data });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate AI card pack";
      console.error("AI Generation Error:", errorMessage);
      return res.status(500).json({ error: errorMessage });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map

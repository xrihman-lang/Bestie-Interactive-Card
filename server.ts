import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON with increased limit for images
  app.use(express.json({ limit: "10mb" }));

  // API endpoint to send photo to Telegram
  app.post("/api/telegram/photo", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "Missing imageBase64" });
      }

      // Hardcoded fallbacks as provided in the user's HTML payload.
      const botToken = process.env.TELEGRAM_BOT_TOKEN || "8688506087:AAFUGGNgSaHjo-FOt-BE3VwPHKxOUvciYAw";
      const chatId = process.env.TELEGRAM_CHAT_ID || "8659391785";

      // 1) Remove the Base64 Data URI header (e.g. data:image/png;base64,)
      const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      
      // 2) Convert to Node Buffer
      const buffer = Buffer.from(base64Data, "base64");

      // 3) Create a Blob to place inside FormData
      const blob = new Blob([buffer], { type: "image/png" });

      // 4) Build FormData payload for Telegram API
      const formData = new FormData();
      formData.append("chat_id", chatId);
      formData.append("photo", blob, "bestie_selfie.png");
      formData.append("caption", "🎉 Aapki bestie ne abhi-abhi selfie click ki hai! ❤️");

      const response = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as any;
      if (!response.ok) {
        console.error("Telegram API Error:", data);
        return res.status(500).json({ error: "Failed to send to Telegram", details: data });
      }

      res.json({ success: true, message: "Photo sent successfully!" });
    } catch (error) {
      console.error("Server API Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Vite middleware for development or Static Serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

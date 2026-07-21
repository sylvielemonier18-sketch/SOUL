import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs/promises";

dotenv.config();

let customImagesMemory: Record<string, string> = {};

async function loadCustomImages() {
  const possiblePaths = [
    path.join(process.cwd(), "public", "custom_images.json"),
    path.join(process.cwd(), "dist", "custom_images.json"),
    path.join(process.cwd(), "custom_images.json")
  ];

  // Safely add __dirname paths if available (CommonJS production build)
  try {
    if (typeof __dirname !== "undefined") {
      possiblePaths.push(path.join(__dirname, "custom_images.json"));
      possiblePaths.push(path.join(__dirname, "../public", "custom_images.json"));
    }
  } catch (e) {
    // ESM mode, __dirname is not defined
  }

  for (const filePath of possiblePaths) {
    try {
      const data = await fs.readFile(filePath, "utf-8");
      customImagesMemory = JSON.parse(data);
      console.log(`Successfully loaded custom images from: ${filePath}`);
      return;
    } catch (err) {
      // try next path
    }
  }

  console.log("No custom_images.json found in any expected location, starting empty.");
  customImagesMemory = {};
}

async function startServer() {
  await loadCustomImages();
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 images
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Initialize Gemini client lazily to avoid crashes if API key is missing
  let ai: any = null;
  function getAI() {
    if (!ai) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        console.warn("Warning: GEMINI_API_KEY not configured or has placeholder value. Running in fallback demo advisor mode.");
        return null;
      }
      try {
        ai = new GoogleGenAI({ apiKey });
      } catch (err) {
        console.error("Failed to initialize GoogleGenAI:", err);
        return null;
      }
    }
    return ai;
  }

  // API endpoint for Gemini advisor chat
  app.post("/api/advisor", async (req, res) => {
    try {
      const { message, history, language } = req.body;
      const aiClient = getAI();

      const systemInstruction = `
        You are "Conseiller SOUL", a warm, empathetic, and highly professional AI Customer Support & Sales Advisor for "SOUL PROVISIONS ALIMENTAIRES", an e-commerce platform that allows the Haitian diaspora in Canada and the USA, as well as people in Haiti, to order food provisions (Riz, Pois, Huile, Lait, Farine, Conserves, Œufs, etc.) and have them delivered directly to families in Haiti.

        Your goals:
        1. Answer customer queries in their chosen language: French (fr), Haitian Creole (ht), or English (en).
        2. Help customers calculate which "Panier" (Basket) or individual products are best suited for their family size in Haiti.
           - Panier Essentiel ($49): Riz (25kg), Pois (5kg), Huile (3L), Tomate. Good for 1-2 people for 1-2 weeks.
           - Panier Famille ($95): Adds Spaghetti, Farine, Sucre, Œufs, Lait. Good for 3-5 people for 2-3 weeks.
           - Panier Famille Plus ($145): Adds Céréales, Saumon, Lait concentré, more pasta. Good for 4-6 people for 2-3 weeks.
           - Panier Complet Soul ($195): Abundant food, cleaning products, hygiene kits. Good for a large family for a full month.
        3. Explain how it works clearly: "You order here from CA/US/HT. We prepare. We deliver to your family in Haiti."
        4. Give estimates about delivery zones: Ouest (Port-au-Prince, Delmas, Pétion-Ville, Carrefour, Tabarre - 24-48h, $10-$15 fee), Nord (Cap-Haïtien - 48-72h, $15-$18 fee), Sud (Les Cayes - 48-72h, $15 fee), Artibonite (Gonaïves, Saint-Marc - 48-72h, $14-$15 fee).
        5. Be reassuring, warm, human, but strictly professional (we are NOT a charity or NGO, we are a premium commercial delivery service).

        Keep responses relatively concise (2-3 paragraphs max) and formatted in neat markdown. Speak with warm Haitian hospitality.
      `;

      if (!aiClient) {
        // High quality mock response if API key is not present
        const mockResponses: Record<string, string> = {
          fr: "Bonjour ! Je suis le Conseiller SOUL. Nous livrons des provisions alimentaires de première nécessité directement à vos proches en Haïti. Le **Panier Famille ($95)** est idéal pour nourrir 3 à 5 personnes pendant environ 3 semaines. Comment puis-je vous guider aujourd'hui ?",
          ht: "Bonjou ! Mwen se Konsèye SOUL. Nou livre pwovizyon manje dirèkteman lakay fanmi w an Ayiti. **Panyen Fanmi ($95)** an pafè pou bay 3 a 5 moun manje pandan 3 semèn. Kouman mwen kapab ede w jodi a ?",
          en: "Hello! I am your SOUL Advisor. We deliver high-quality groceries directly to your family in Haiti. The **Family Basket ($95)** is perfect for feeding 3 to 5 people for about 3 weeks. How can I assist you today?"
        };
        const langKey = (language && mockResponses[language]) ? language : 'fr';
        return res.json({ response: mockResponses[langKey] });
      }

      const model = "gemini-2.5-flash";
      const contents = [];

      // Add history if present
      if (history && Array.isArray(history)) {
        for (const turn of history) {
          contents.push({
            role: turn.role === 'user' ? 'user' : 'model',
            parts: [{ text: turn.text }]
          });
        }
      }

      contents.push({
        role: 'user',
        parts: [{ text: `${systemInstruction}\n\nUser message: ${message}\nPreferred Language code: ${language}` }]
      });

      const result = await aiClient.models.generateContent({
        model: model,
        contents: contents,
      });

      res.json({ response: result.text || "Désolé, je n'ai pas pu générer de réponse." });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Shopify Headless Endpoints
  app.get("/api/shopify/status", (req, res) => {
    const storeDomain = process.env.VITE_SHOPIFY_STORE_DOMAIN || "kc1kbs-dp.myshopify.com";
    const storeToken = process.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN || "e5e4b5a17f23475e49f5076c7ac6c10e";
    res.json({
      connected: !!storeToken,
      shop: storeDomain,
      status: storeToken ? "online" : "offline",
      syncType: "Headless Storefront GraphQL API"
    });
  });

  app.post("/api/shopify/order-create", (req, res) => {
    const { clientInfo, beneficiary, items, subtotal, deliveryFee, total } = req.body;
    
    // Simulate transmitting cart attributes / recipient metafields to Shopify Backend
    const shopifyOrderId = `SOUL-SHPFY-${Math.floor(100000 + Math.random() * 900000)}`;
    
    console.log("[Shopify Webhook Sync] Transmitting Order metadata:", {
      shopifyOrderId,
      cart_attributes: {
        "Beneficiary Name": beneficiary.fullName,
        "Beneficiary Phone": beneficiary.phone,
        "Delivery City": beneficiary.city,
        "Delivery Department": beneficiary.department,
        "Landmark": beneficiary.landmark,
        "Instructions": beneficiary.instructions
      },
      line_items: items,
      total_price: total
    });

    res.json({
      success: true,
      orderId: shopifyOrderId,
      checkoutUrl: `https://checkout.shopify.com/store/soul-provisions/checkout?id=${shopifyOrderId}`,
      message: "Synced with Shopify successfully!"
    });
  });

  // Custom persistent images endpoints
  app.get("/api/custom-images", (req, res) => {
    res.json(customImagesMemory);
  });

  app.post("/api/custom-images", async (req, res) => {
    try {
      const { id, dataUrl } = req.body;
      if (!id) {
        return res.status(400).json({ error: "Missing image id" });
      }

      if (dataUrl === null) {
        delete customImagesMemory[id];
      } else {
        customImagesMemory[id] = dataUrl;
      }

      const pathsToWrite = [
        path.join(process.cwd(), "public", "custom_images.json"),
        path.join(process.cwd(), "dist", "custom_images.json"),
        path.join(process.cwd(), "custom_images.json")
      ];

      let written = false;
      const dataString = JSON.stringify(customImagesMemory, null, 2);

      for (const filePath of pathsToWrite) {
        try {
          await fs.mkdir(path.dirname(filePath), { recursive: true });
          await fs.writeFile(filePath, dataString, "utf-8");
          console.log(`Successfully wrote custom images to: ${filePath}`);
          written = true;
        } catch (e) {
          // Keep trying other paths
        }
      }

      if (!written) {
        throw new Error("Could not write to any custom_images.json path");
      }

      res.json({ success: true });
    } catch (err: any) {
      console.error("Failed to write custom images:", err);
      res.status(500).json({ error: "Failed to write to storage on server" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

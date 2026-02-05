const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();
const port = 3001;

// Enable CORS to allow requests from your React frontend
app.use(cors());
app.use(express.json());

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

app.post("/api/parse", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    // Use a fast model for quick responses
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const chatPrompt = `
      Analyze the following food entry: "${prompt}".
      Extract or estimate the following information and return it as a raw JSON object (no markdown, no backticks):
      {
        "item": "Name of the food item",
        "category": "Food category (e.g., Dairy, Produce, Meat, Snack)",
        "cost": number (estimated cost in USD if not specified),
        "calories": number (estimated calories),
        "protein": number (estimated protein in grams)
      }
    `;

    const result = await model.generateContent(chatPrompt);
    const response = await result.response;
    const text = response.text();

    // Clean up the response to ensure valid JSON
    const jsonStr = text.replace(/```json|```/g, "").trim();
    const data = JSON.parse(jsonStr);

    res.json(data);
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({ error: "Failed to process entry" });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

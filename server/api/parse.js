const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const generationConfig = {
      temperature: 0.2,
      topK: 1,
      topP: 1,
      maxOutputTokens: 2048,
    };
    
    const safetySettings = [
        {
          category: 'HARM_CATEGORY_HARASSMENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_HATE_SPEECH',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
      ];
  
      const parts = [
        {text: "You are an expert nutrition and expense tracker. Parse the following user input to identify the item, cost, calories, protein, and category. Return the data in a structured JSON format. The user's input is:\n\n'Spent $15 on 500g Chicken Breast'\n\nReturn JSON output:\n{\n  \"item\": \"500g Chicken Breast\",\n  \"cost\": 15,\n  \"calories\": 825,\n  \"protein\": 155,\n  \"category\": \"Groceries\"\n}"},{text: "input: Spent $10 on a whey protein shake"},{text: "output: {\n  \"item\": \"Whey Protein Shake\",\n  \"cost\": 10,\n  \"calories\": 300,\n  \"protein\": 40,\n  \"category\": \"Supplements\"\n}"},{text: "input: $5 for a coffee"},{text: "output: {\n  \"item\": \"Coffee\",\n  \"cost\": 5,\n  \"calories\": 5,\n  \"protein\": 0,\n  \"category\": \"Dining Out\"\n}"},{text: `input: ${prompt}`},{text: "output: "},
      ];
  
      const result = await model.generateContent({
        contents: [{ role: "user", parts }],
        generationConfig,
        safetySettings,
      });

    const response = result.response;
    const jsonResponse = JSON.parse(response.text());

    res.json(jsonResponse);
  } catch (error) {
    console.error('Error parsing prompt:', error);
    res.status(500).json({ error: 'Failed to parse prompt' });
  }
});

module.exports = router;

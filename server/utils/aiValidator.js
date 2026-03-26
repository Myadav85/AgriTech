const axios = require('axios');
const fs = require('fs');
require('dotenv').config();

/**
 * Validates a product image using OpenRouter (Gemini 1.5 Flash)
 * @param {string} imagePath - Local path to the uploaded image
 * @param {string} category - Product category (seed, fertilizer, pesticide, herbicide, equipment)
 * @param {string} productName - Name of the product for context
 * @returns {Promise<{isValid: boolean, reason: string}>}
 */
const validateProductImage = async (imagePath, category, productName) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey || apiKey === 'your_openrouter_api_key_here') {
    // If no key, we log but allow to avoid site breakage
    return { isValid: true, reason: 'AI Validation skipped (no API key)' };
  }

  try {
    // Read image file as base64
    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString('base64');
    const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';

    const prompt = `
      You are an agricultural product expert for "Krishi Seed Store". 
      A seller is uploading an image for a product named "${productName}" under the category "${category}".
      
      Verify if this image is appropriate and relevant for this category.
      Valid categories are: seed, fertilizer, pesticide, herbicide, equipment, other.
      
      Rules:
      1. If the image is unrelated (e.g., people, cars, furniture, random household items), return isValid: false.
      2. If it's a drawing or clip-art, return isValid: false.
      3. If it clearly belongs to a DIFFERENT agricultural category (e.g., uploading a tractor for "seeds"), return isValid: false.
      4. If it's a relevant agricultural product or packaging for "${category}", return isValid: true.
      
      Provide a short reason in Hindi/English mixed (Hinglish).
      Respond ONLY with this JSON format:
      { "isValid": boolean, "reason": string }
    `;

    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`
              }
            }
          ]
        }
      ]
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5000',
        'X-Title': 'Krishi Seed Store'
      }
    });

    const content = response.data.choices[0].message.content;
    
    // Clean JSON if AI adds markdown blocks
    const cleanedText = content.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedText);

  } catch (error) {
    console.error('❌ OpenRouter AI Validation Error:', error.response?.data || error.message);
    return { isValid: true, reason: 'Validation error par allow kar diya gaya hai.' };
  }
};

module.exports = { validateProductImage };

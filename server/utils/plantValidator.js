const axios = require('axios');
const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });

/**
 * Get MIME type from file extension
 */
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.bmp': 'image/bmp',
  };
  return mimeTypes[ext] || 'image/jpeg';
}

/**
 * Validates a crop image using OpenRouter (Gemini Vision).
 * Checks if the uploaded image (grain, fruit, vegetable, etc.) matches the crop type.
 *
 * @param {string} imagePath - Local path to the uploaded image file
 * @param {string} cropType  - The crop type entered by the farmer (e.g., "Wheat", "Rice", "Tomato")
 * @returns {Promise<{isValid: boolean, identifiedPlant: string|null, confidence: number|null, reason: string}>}
 */
const validateCropImage = async (imagePath, cropType) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey || apiKey === 'your_openrouter_api_key_here' || apiKey === 'undefined') {
    return { isValid: true, identifiedPlant: null, confidence: null, reason: 'Validation skipped (no API key)' };
  }

  try {
    if (!fs.existsSync(imagePath)) {
      return { isValid: false, identifiedPlant: null, confidence: null, reason: 'Image file not found.' };
    }

    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString('base64');
    const mimeType = getMimeType(imagePath);

    const prompt = `You are a professional agricultural auditor. A farmer is trying to sell a crop they claim is "${cropType}".

Your job is to visually verify if the uploaded image matches "${cropType}".
The image could show the harvested produce (grains, seeds, pods, fruits, vegetables), the growing plant in the field, or the crop in sacks/bags.

Strict Rules:
1. If the image clearly shows "${cropType}" in any form, return isValid: true.
2. If the image shows a completely DIFFERENT crop (e.g., they chose Rice but uploaded Wheat), return isValid: false.
3. If the image is non-agricultural (people, buildings, animals, cars), return isValid: false.
4. If the image is too blurry to identify but there is a reasonable hint it's the right crop, be somewhat lenient.

Respond ONLY with this JSON:
{ "isValid": true/false, "detectedItem": "what you see in one or two words", "reason": "a very short explanation in Hinglish" }`;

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
        'X-Title': 'AgriTech Crop Verification'
      },
      timeout: 30000
    });

    const content = response.data.choices[0].message.content;
    const cleanedText = content.replace(/```json|```/g, '').trim();
    const result = JSON.parse(cleanedText);

    return {
      isValid: !!result.isValid,
      identifiedPlant: result.detectedItem,
      confidence: null,
      reason: result.reason
    };

  } catch (error) {
    const errorData = error.response?.data;
    console.error('❌ Crop Validation Error:', errorData || error.message);
    const specificError = errorData?.error?.message || errorData?.message;
    return {
      isValid: false,
      identifiedPlant: null,
      confidence: null,
      reason: `Verification service issue: ${specificError || 'Please try again later.'}`
    };
  }
};

module.exports = { validateCropImage };

const axios = require('axios');
const fs = require('fs');
require('dotenv').config();

/**
 * Validates a product image using OpenRouter (Gemini 1.5 Flash)
 * @param {string} imagePath - Local path to the uploaded image
 * @param {string} category
 * @param {string} productName
 * @param {string} brand
 * @param {string|object} unitInfo - String or object containing unit, unitValue, subUnit
 * @param {string} description
 * @param {string[]} tags
 * @returns {Promise<{isValid: boolean, reason: string}>}
 */
const validateProductImage = async (imagePath, category, productName, brand, unitInfo, description, tags) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey || apiKey === 'your_openrouter_api_key_here') {
    return { isValid: true, reason: 'AI Validation skipped (no API key)' };
  }

  try {
    let imageUrl;
    if (imagePath.startsWith('http')) {
      imageUrl = imagePath;
    } else {
      const imageData = fs.readFileSync(imagePath);
      const base64Image = imageData.toString('base64');
      const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';
      imageUrl = `data:${mimeType};base64,${base64Image}`;
    }

    const prompt = `
      You are an agricultural product expert for "Krishi Seed Store". 
      A seller is uploading an image for a product with the following details:
      - Name: "${productName}"
      - Brand: "${brand || 'Unknown'}"
      - Category: "${category}"
      - Unit/Size: "${typeof unitInfo === 'object' ? JSON.stringify(unitInfo) : unitInfo}"
      - Description: "${description}"
      - Tags: "${Array.isArray(tags) ? tags.join(', ') : tags}"
      
      Task:
      1. Analyze the image carefully. Read all labels, text, brand names, and weight/size markings.
      2. If the exact weight/volume is NOT printed on the image, estimate the approximate quantity based on the visual size of the packaging.
      3. Verify if the image content is reasonably consistent with ALL the provided details.
      4. REJECT ONLY IF:
         - The image shows a DIFFERENT brand than "${brand}".
         - The category "${category}" is a total mismatch.
         - The name "${productName}" describes a completely different product.
         - The weight/unit matches is IMPOSSIBLE (e.g., input is "50kg" but image is a tiny 100g packet, or input is "100ml" but image is a huge 20L drum). 
         - If the visual size is reasonably close to "${typeof unitInfo === 'object' ? JSON.stringify(unitInfo) : unitInfo}", then ALLOW it.
      
      Respond ONLY with this JSON format:
      { "isValid": boolean, "reason": "Reason in Hinglish (Hindi + English). Explain if it matched exactly or was an estimation." }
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
                url: imageUrl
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
    console.log('🤖 AI Raw Response:', content);
    
    // Clean JSON if AI adds markdown blocks
    const cleanedText = content.replace(/```json|```/g, '').trim();
    const result = JSON.parse(cleanedText);
    console.log('✅ AI Parsed Result:', result);
    return result;

  } catch (error) {
    console.error('❌ OpenRouter AI Validation Error:', error.response?.data || error.message);
    return { isValid: true, reason: 'Validation error par allow kar diya gaya hai.' };
  }
};

const validateShopImage = async (imagePath, type, shopName, shopAddress, shopContact, ownerName) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || apiKey === 'your_openrouter_api_key_here') return { isValid: true, reason: 'AI skipped' };

  try {
    let imageUrl;
    if (imagePath.startsWith('http')) {
      imageUrl = imagePath;
    } else {
      const imageData = fs.readFileSync(imagePath);
      const base64Image = imageData.toString('base64');
      const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';
      imageUrl = `data:${mimeType};base64,${base64Image}`;
    }

    const prompt = `
      You are an expert brand reviewer for "Krishi Seed Store". 
      A seller is uploading a banner for their shop.
      
      Official Profile Details:
      - Shop Name: "${shopName}"
      - Address: "${shopAddress}"
      - Contact/WhatsApp: "${shopContact}"
      - Owner Name: "${ownerName}"
      
      VALIDATION RULES:
      1. GIBBERISH CHECK: If the Official Details look like random keyboard mashing (e.g., "sdfgh", "djfkn"), REJECT immediately.
      2. BANNER RELEVANCE: It must be a professional shop banner or relevant agricultural background.
      3. TEXT MATCHING (FLEXIBLE): 
         - Name & Contact: Should be a close match.
         - ADDRESS (FLEXIBLE): If the banner has an address, it ONLY needs to be consistent with the Profile Address. 
           - PASS if the banner has MORE detail (e.g., banner says "Main Road, Dongargaon" but profile only says "${shopAddress}"). 
           - REJECT ONLY IF THERE IS A CONTRADICTION (e.g., banner says "Lucknow" but profile says "Delhi").
         - If NO text is visible, allow it based on general agricultural relevance.
      
      Respond ONLY with this JSON format:
      { "isValid": boolean, "reason": "Short reason in Hinglish. Be helpful." }
    `;

    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: "google/gemini-2.0-flash-001",
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: imageUrl } }] }]
    }, {
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' }
    });

    const cleanedText = response.data.choices[0].message.content.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    return { isValid: true, reason: 'Allowed on error' };
  }
};

module.exports = { validateProductImage, validateShopImage };

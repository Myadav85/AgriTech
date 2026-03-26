const axios = require('axios');
require('dotenv').config();

async function listOpenRouterModels() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  console.log("Using API Key starting with:", apiKey.substring(0, 8));

  try {
    const res = await axios.get('https://openrouter.ai/api/v1/models', {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    
    const models = res.data.data;
    const geminiModels = models.filter(m => m.id.toLowerCase().includes('gemini') && m.id.toLowerCase().includes('flash'));
    
    console.log("\nAvailable Gemini Flash models on OpenRouter:");
    geminiModels.forEach(m => console.log(`- ${m.id} (${m.name})`));
    
  } catch (err) {
    console.error("Error fetching models:", err.response?.data || err.message);
  }
}

listOpenRouterModels();

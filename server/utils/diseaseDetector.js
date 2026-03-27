const axios = require('axios');
const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });

/**
 * Detects plant diseases and health issues using Plant.id (Kindwise) v3 API.
 *
 * @param {string} imagePath - Local path to the plant image file
 * @returns {Promise<{isHealthy: boolean, diseaseName: string, confidence: number, remedies: string[], organicRemedies: string[]}>}
 */
const getPlantHealth = async (imagePath) => {
  const apiKey = process.env.PLANT_ID_API_KEY;

  if (!apiKey || apiKey === 'undefined') {
    throw new Error('Plant.id API key is missing. Check your .env file.');
  }

  try {
    if (!fs.existsSync(imagePath)) {
      throw new Error('Image file not found on server.');
    }

    const base64Image = fs.readFileSync(imagePath).toString('base64');

    const response = await axios.post('https://api.plant.id/v3/identification', {
      images: [base64Image],
      health: 'all',
      similar_images: true,
      symptoms: true
    }, {
      headers: {
        'Api-Key': apiKey,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const data = response.data;
    const resultObj = data.result;

    if (!resultObj || !resultObj.is_healthy) {
      return { isHealthy: true, diseaseName: 'No issues detected', confidence: 100, remedies: [], organicRemedies: [] };
    }

    const healthProb = resultObj.is_healthy.probability;
    const diseases = resultObj.disease?.suggestions || [];
    const topDisease = diseases.length > 0 ? diseases[0] : null;

    const isUnhealthy = !resultObj.is_healthy.binary || 
                        (topDisease && topDisease.probability > 0.15) || 
                        (healthProb < 0.70);

    const finalTopDisease = isUnhealthy ? topDisease : null;

    // Extract identified plant name
    const plantSuggestions = data.result.classification?.suggestions || [];
    let detectedPlantName = 'Unknown Plant';
    if (plantSuggestions.length > 0) {
      const topPlant = plantSuggestions[0];
      detectedPlantName = topPlant.details?.common_names ? topPlant.details.common_names[0] : topPlant.name;
      detectedPlantName = detectedPlantName.charAt(0).toUpperCase() + detectedPlantName.slice(1);
    }

    let chemicalRemedies = [];
    let biologicalRemedies = [];
    let diseaseDisplayName = 'Healthy';

    if (finalTopDisease) {
      diseaseDisplayName = finalTopDisease.details?.common_names ? finalTopDisease.details.common_names[0] : finalTopDisease.name;
      diseaseDisplayName = diseaseDisplayName.charAt(0).toUpperCase() + diseaseDisplayName.slice(1);

      if (finalTopDisease.details?.treatment) {
        const treatment = finalTopDisease.details.treatment;
        if (treatment.chemical) chemicalRemedies = treatment.chemical;
        if (treatment.biological) biologicalRemedies = treatment.biological;
      }
      
      // FALLBACK: If Plant.id provided no medicine, ask Gemini (Agricultural Expert)
      if (chemicalRemedies.length === 0 && biologicalRemedies.length === 0) {
        try {
          const openRouterKey = process.env.OPENROUTER_API_KEY;
          if (!openRouterKey) throw new Error('OpenRouter key missing');

          const geminiResponse = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: "google/gemini-2.0-flash-001",
            messages: [{
              role: "user",
              content: `You are a professional agricultural expert. A ${detectedPlantName} plant has been diagnosed with "${diseaseDisplayName}". Provide a focused treatment plan. Respond ONLY with this JSON structure: {"chemical": ["specific medicines"], "organic": ["biological remedies"]}`
            }]
          }, {
            headers: {
              'Authorization': `Bearer ${openRouterKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 15000
          });

          const geminiContent = geminiResponse.data.choices[0]?.message?.content;
          if (geminiContent) {
            const treatments = JSON.parse(geminiContent.replace(/```json|```/g, '').trim());
            if (treatments.chemical) chemicalRemedies = treatments.chemical;
            if (treatments.organic) biologicalRemedies = treatments.organic;
          }
        } catch (gemError) {
          console.error('⚠️ Gemini Fallback failed:', gemError.message);
        }
      }
    }

    return {
      isHealthy: !isUnhealthy,
      detectedPlant: detectedPlantName,
      diseaseName: diseaseDisplayName,
      confidence: finalTopDisease ? (finalTopDisease.probability * 100) : (healthProb * 100),
      severity: 'medium',
      remedies: chemicalRemedies.length > 0 ? chemicalRemedies : ['Consult an agricultural expert for specific medicine recommendations.'],
      organicRemedies: biologicalRemedies.length > 0 ? biologicalRemedies : ['Use organic neem oil or compost as a general health booster.'],
    };

  } catch (error) {
    console.error('❌ AI Process Error:', error.response?.data || error.message);
    throw new Error('AI service is temporarily unavailable. Please try again later.');
  }
};

module.exports = { getPlantHealth };
